import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { isThruRateLimitError, type GeneratedKeyPair } from "@thru/sdk";
import { createThruClient } from "@thru/sdk/client";
import { decodeAddress, encodeSignature } from "@thru/sdk/helpers";

import { RPC_URL } from "../src/chain/network";
import type { IndexOf } from "../src/chain/instructions";

export const thru = createThruClient({ baseUrl: RPC_URL, apiKey: process.env.THRU_API_KEY });

const KEY_DIR = join(process.cwd(), ".keys");
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export async function withRetry<T>(fn: () => Promise<T>, attempts = 8): Promise<T> {
  for (let i = 0; ; i++) {
    try {
      return await fn();
    } catch (err) {
      if (!isThruRateLimitError(err) || i >= attempts) throw err;
      await sleep((err.retryAfterSeconds ?? 1) * 1000 + i * 250);
    }
  }
}

const toHex = (b: Uint8Array) => Buffer.from(b).toString("hex");
const fromHex = (s: string) => new Uint8Array(Buffer.from(s, "hex"));

export async function key(name: string): Promise<GeneratedKeyPair> {
  const file = join(KEY_DIR, `${name}.json`);
  if (existsSync(file)) {
    const saved = JSON.parse(readFileSync(file, "utf8"));
    return { address: saved.address, publicKey: fromHex(saved.publicKey), privateKey: fromHex(saved.privateKey) };
  }
  const kp = await thru.keys.generateKeyPair();
  mkdirSync(KEY_DIR, { recursive: true });
  writeFileSync(
    file,
    JSON.stringify({ address: kp.address, publicKey: toHex(kp.publicKey), privateKey: toHex(kp.privateKey) }, null, 2),
    { mode: 0o600 },
  );
  return kp;
}

export async function accountData(address: string): Promise<Uint8Array | null> {
  try {
    const acc = await withRetry(() => thru.accounts.get(address));
    return acc.data?.data ?? new Uint8Array();
  } catch (err) {
    if (String(err).includes("not found")) return null;
    throw err;
  }
}

export async function balance(address: string): Promise<bigint> {
  const acc = await withRetry(() => thru.accounts.get(address));
  return acc.meta?.balance ?? 0n;
}

export async function creationProof(address: string): Promise<Uint8Array> {
  const proof = await withRetry(() => thru.proofs.generate({ address, proofType: 1 }));
  return proof.proof;
}

type Outcome = { signature: string; events: Uint8Array[]; computeUnits: number };

async function submit(wire: Uint8Array): Promise<Outcome> {
  for await (const update of thru.transactions.sendAndTrack(wire, { timeoutMs: 60_000 })) {
    const result = update.executionResult;
    if (!result) continue;
    const signature = update.signature ? encodeSignature(update.signature.value) : "?";
    if (result.vmError !== 0 || result.userErrorCode !== 0n) {
      throw new Error(
        `tx ${signature} failed: vmError=${result.vmError} userError=0x${result.userErrorCode.toString(16)}`,
      );
    }
    const events = (result as { events?: { payload: Uint8Array }[] }).events ?? [];
    return { signature, events: events.map((e) => e.payload), computeUnits: result.consumedComputeUnits };
  }
  throw new Error("transaction stream ended without a result");
}

export async function ensureAccount(kp: GeneratedKeyPair) {
  if ((await accountData(kp.address)) !== null) return;
  const tx = await withRetry(() => thru.accounts.create({ publicKey: kp.address }));
  await tx.sign(kp.privateKey);
  await submit(tx.toWire());
}

export async function send(
  payer: GeneratedKeyPair,
  p: {
    program: string;
    readWrite?: string[];
    readOnly?: string[];
    data: (at: IndexOf, byBytes: (pubkey: Uint8Array) => number) => Uint8Array | Promise<Uint8Array>;
    stateUnits?: number;
  },
): Promise<Outcome> {
  // The fee payer and the program already sit at slots 0 and 1.
  const taken = new Set([payer.address, p.program]);
  const readWrite = [...new Set(p.readWrite ?? [])].filter((a) => !taken.has(a));
  const readOnly = [...new Set(p.readOnly ?? [])].filter((a) => !taken.has(a) && !readWrite.includes(a));

  const signed = await withRetry(() =>
    thru.transactions.buildAndSign({
      feePayer: { publicKey: payer.address, privateKey: payer.privateKey },
      program: p.program,
      header: { fee: 0n, computeUnits: 1_000_000, memoryUnits: 10_000, stateUnits: p.stateUnits ?? 0 },
      accounts: { readWrite, readOnly },
      instructionData: async ({ getAccountIndex }) =>
        p.data((address) => getAccountIndex(decodeAddress(address)), (pubkey) => getAccountIndex(pubkey)),
    }),
  );
  return withRetry(() => submit(signed.rawTransaction));
}

export function check(ok: unknown, message: string): asserts ok {
  if (!ok) throw new Error(`check failed: ${message}`);
}

export const step = (label: string) => console.log(`\n· ${label}`);
