import type { Thru } from "@thru/sdk/client";
import { decodeAddress, encodeSignature } from "@thru/sdk/helpers";
import { buildWalletAccountContext, bytesToBase64 } from "@thru/programs/wallet";

import type { IndexOf } from "@/chain/instructions";
import { MARKET_ERRORS } from "@/chain/errors";

type Signer = {
  signTransaction(intent: {
    walletAddress?: string;
    programAddress: string;
    instructionData: string;
    readWriteAddresses?: string[];
    readOnlyAddresses?: string[];
    stateUnits?: number;
    review?: { appName: string; programAddress: string; instruction?: string };
  }): Promise<string>;
};

export type WalletCall = {
  program: string;
  readWrite: string[];
  readOnly?: string[];
  build: (at: IndexOf) => Uint8Array | Promise<Uint8Array>;
  /** Number of accounts this call creates. */
  stateUnits?: number;
  label: string;
};

export class TxError extends Error {
  constructor(
    message: string,
    readonly signature?: string,
    readonly code?: bigint,
  ) {
    super(message);
  }
}

function base64ToBytes(value: string) {
  const bin = atob(value);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

export async function sendThroughWallet(
  signer: Signer,
  thru: Thru,
  walletAddress: string,
  call: WalletCall,
  onStage?: (stage: "sign" | "submit") => void,
): Promise<string> {
  // The wallet wraps our instruction in its own program and picks the fee
  // payer, so slot 0 and 1 are spoken for. This context mirrors that layout.
  const ctx = buildWalletAccountContext({
    walletAddress,
    readWriteAccounts: call.readWrite.map((a) => decodeAddress(a)),
    readOnlyAccounts: [call.program, ...(call.readOnly ?? [])].map((a) => decodeAddress(a)),
  });
  const data = await call.build((address) => ctx.getAccountIndex(decodeAddress(address)));

  onStage?.("sign");
  const signed = await signer.signTransaction({
    walletAddress,
    programAddress: call.program,
    instructionData: bytesToBase64(data),
    readWriteAddresses: ctx.readWriteAddresses,
    readOnlyAddresses: ctx.readOnlyAddresses,
    stateUnits: call.stateUnits ?? 0,
    review: { appName: "Patina", programAddress: call.program, instruction: call.label },
  });

  onStage?.("submit");
  for await (const update of thru.transactions.sendAndTrack(base64ToBytes(signed), { timeoutMs: 60_000 })) {
    const result = update.executionResult;
    if (!result) continue;
    const signature = update.signature ? encodeSignature(update.signature.value) : undefined;
    if (result.vmError !== 0 || result.userErrorCode !== 0n) {
      const known = MARKET_ERRORS[Number(result.userErrorCode)];
      throw new TxError(known ?? `The network rejected the transaction (${result.vmError || result.userErrorCode})`, signature, result.userErrorCode);
    }
    return signature ?? "";
  }
  throw new TxError("Sent, but the network did not confirm in time. Check your vault in a moment.");
}
