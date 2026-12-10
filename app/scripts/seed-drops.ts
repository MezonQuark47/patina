/**
 * Puts a few drops on the shelf so /drops has something in every state: a
 * series minting now, an edition in its allowlist phase, an open edition with
 * an end date, and one opening later. Safe to run again: a collection that
 * already has a drop open is left as it is.
 *
 *   npm run seed:drops -- [wallet …]    extra wallets go on the Night Ferry allowlist
 */
import { randomBytes } from "node:crypto";

import { deriveTokenAccountAddress } from "@thru/programs/token";

import { decodeNftMint } from "../src/chain/accounts";
import { collectionProfileAddress, marketConfigAddress, nftMintAddress, seed32 } from "../src/chain/addresses";
import { nftInitializeMintIx, setCollectionIx, type DropTerms } from "../src/chain/instructions";
import { plateTemplate } from "../src/chain/metadata";
import { PROGRAM } from "../src/chain/network";
import type { WalletCall } from "../src/wallet/submit";
import { allowlistCalls, dropCall, infoCall, mintCall, readConfig, readDrop } from "../src/wallet/trade";
import { accountData, creationProof, key, send, step, thru, withRetry } from "./lib";

type Keys = Awaited<ReturnType<typeof key>>;

const exec = (who: Keys, call: WalletCall) =>
  send(who, { program: call.program, readWrite: call.readWrite, readOnly: call.readOnly, stateUnits: call.stateUnits, data: (at) => call.build(at) });

const HOUR_MS = 3_600_000;
const height = async () => BigInt((await withRetry(() => thru.blocks.getBlockHeight())).finalized);
const usd = (n: number) => BigInt(Math.round(n * 1_000_000));

async function main() {
  const alice = await key("alice");
  const bob = await key("bob");
  const admin = await key("admin");
  const config = await readConfig(thru);
  if (!config) throw new Error("market config missing");
  const usdOf = (who: string) => deriveTokenAccountAddress(thru, who, config.usdMint, PROGRAM.token).address;
  const extra = process.argv.slice(2).filter((a) => /^ta[A-Za-z0-9_-]{44}$/.test(a));

  // The config account remembers when its slot was produced; against the current height that gives the pace.
  const cfgAcc = await withRetry(() => thru.accounts.get(marketConfigAddress()));
  const ctx = cfgAcc.versionContext;
  const now0 = await height();
  const msPerSlot = ctx?.slot && ctx.blockTimestampNs ? (Date.now() - Number(ctx.blockTimestampNs / 1_000_000n)) / Number(now0 - BigInt(ctx.slot)) : 150;
  console.log(`  ${msPerSlot.toFixed(1)} ms per slot`);
  const slots = (ms: number) => BigInt(Math.ceil(ms / msPerSlot));

  async function collection(owner: Keys, seedText: string, name: string, about: string, royaltyBps: number) {
    const seed = seed32(seedText);
    const mint = nftMintAddress(seed);
    if ((await accountData(mint)) === null) {
      await send(owner, {
        program: PROGRAM.nft,
        readWrite: [mint],
        stateUnits: 1,
        data: async (at) => nftInitializeMintIx(at, { mint, authority: owner.address, seed, proof: await creationProof(mint) }),
      });
    }
    const profile = collectionProfileAddress(mint);
    const hasProfile = (await accountData(profile)) !== null;
    if (!hasProfile) {
      await send(owner, {
        program: PROGRAM.market,
        readWrite: [profile],
        readOnly: [marketConfigAddress(), mint, usdOf(owner.address)],
        stateUnits: 1,
        data: async (at) =>
          setCollectionIx(at, {
            config: marketConfigAddress(),
            collection: profile,
            mint,
            creatorUsd: usdOf(owner.address),
            royaltyBps,
            creator: owner.address,
            name,
            proof: await creationProof(profile),
          }),
      });
      await exec(owner, await infoCall(thru, mint, name, { about, website: "", x: "", discord: "" }));
    }
    return mint;
  }

  async function open(owner: Keys, mint: string, name: string, terms: DropTerms, allow: string[] = []) {
    const current = await readDrop(thru, mint);
    if (current?.open) {
      console.log(`  ${name}: already open, ${current.minted} minted`);
      return false;
    }
    await exec(owner, await dropCall(thru, { mint, name }, terms, terms.currency === "THRU" ? owner.address : usdOf(owner.address)));
    if (allow.length) for (const call of await allowlistCalls(thru, mint, allow)) await exec(owner, call);
    console.log(`  ${name}: open`);
    return true;
  }

  async function mintAs(who: Keys, mint: string, name: string, phase: "allowlist" | "public", pos = 0) {
    const d = await readDrop(thru, mint);
    if (!d) return;
    await exec(who, await mintCall(thru, who.address, { ...d, name }, phase, config!, d.currency === "THRUSD" ? usdOf(who.address) : null, pos));
  }

  step("Tidewater: a numbered series, minting now");
  {
    const name = "Tidewater";
    const mint = await collection(alice, "patina.drops.tidewater", name, "Forty plates poured as the tide turned. Each one takes the next number.", 600);
    const now = await height();
    const fresh = await open(alice, mint, name, {
      currency: "THRUSD",
      price: usd(3),
      allowPrice: usd(3),
      startSlot: now,
      publicSlot: now,
      endSlot: now + slots(14 * 24 * HOUR_MS),
      supply: 40n,
      walletLimit: 5,
      uri: plateTemplate(randomBytes(9).toString("hex"), name, name, true),
    });
    if (fresh) {
      for (const who of [bob, bob, admin]) await mintAs(who, mint, name, "public");
      console.log("  3 minted");
    }
  }

  step("Night Ferry: an edition of 25, allowlist first");
  {
    const name = "Night Ferry";
    const mint = await collection(bob, "patina.drops.night-ferry", name, "One crossing, twenty-five prints. The allowlist goes first at a lower price.", 500);
    const now = await height();
    const allow = [alice.address, bob.address, admin.address, ...extra];
    const fresh = await open(
      bob,
      mint,
      name,
      {
        currency: "THRUSD",
        price: usd(4),
        allowPrice: usd(2.5),
        startSlot: now,
        publicSlot: now + slots(48 * HOUR_MS),
        endSlot: now + slots(10 * 24 * HOUR_MS),
        supply: 25n,
        walletLimit: 2,
        uri: plateTemplate(randomBytes(9).toString("hex"), "Night Ferry", name, false),
      },
      allow,
    );
    if (fresh) {
      await mintAs(alice, mint, name, "allowlist", 0);
      console.log(`  alice minted on the allowlist; ${allow.length} wallets listed`);
    }
  }

  step("Lantern Hours: an open edition for five days");
  {
    const name = "Lantern Hours";
    const mint = await collection(alice, "patina.drops.lantern-hours", name, "As many as people want, for five days, then never again.", 400);
    const now = await height();
    const fresh = await open(alice, mint, name, {
      currency: "THRUSD",
      price: usd(1),
      allowPrice: usd(1),
      startSlot: now,
      publicSlot: now,
      endSlot: now + slots(5 * 24 * HOUR_MS),
      supply: 0n,
      walletLimit: 0,
      uri: plateTemplate(randomBytes(9).toString("hex"), "Lantern Hours", name, false),
    });
    if (fresh) {
      await mintAs(bob, mint, name, "public");
      await mintAs(admin, mint, name, "public");
      console.log("  2 minted");
    }
  }

  step("Slow Signal: a free series opening in six hours");
  {
    const name = "Slow Signal";
    const mint = await collection(bob, "patina.drops.slow-signal", name, "A hundred free plates, two per wallet, once the signal comes through.", 250);
    const now = await height();
    const start = now + slots(6 * HOUR_MS);
    await open(bob, mint, name, {
      currency: "THRUSD",
      price: 0n,
      allowPrice: 0n,
      startSlot: start,
      publicSlot: start,
      endSlot: 0n,
      supply: 100n,
      walletLimit: 2,
      uri: plateTemplate(randomBytes(9).toString("hex"), name, name, true),
    });
  }

  for (const mint of ["patina.drops.tidewater", "patina.drops.night-ferry", "patina.drops.lantern-hours", "patina.drops.slow-signal"].map((s) =>
    nftMintAddress(seed32(s)),
  )) {
    const m = decodeNftMint((await accountData(mint))!);
    console.log(`  ${mint}  authority ${m?.authority.slice(0, 10)}…  next #${(m?.nextId ?? 0n) + 1n}`);
  }
  console.log("\nDrops seeded.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
