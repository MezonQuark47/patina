"use client";

import { useEffect, useState } from "react";
import type { Thru } from "@thru/sdk/client";
import { decodeAddress, encodeAddress } from "@thru/sdk/helpers";
import { createInitializeAccountInstruction, deriveTokenAccountAddress, parseTokenAccountData } from "@thru/programs/token";

import { PROGRAM } from "@/chain/network";
import type { WalletCall } from "./submit";
import { useSession } from "./useSession";

export type UsdAccount = { address: string; balance: bigint | null };

/** The holder's THRUSD token account for the market's mint; balance is null until it exists. */
export function useUsdAccount(owner: string | null, mint: string | null | undefined, tick = 0) {
  const { thru } = useSession();
  const [info, setInfo] = useState<UsdAccount & { key: string } | null>(null);
  const key = `${owner}:${mint}:${tick}`;

  useEffect(() => {
    if (!thru || !owner || !mint) return;
    const address = deriveTokenAccountAddress(thru, owner, mint, PROGRAM.token).address;
    let live = true;
    thru.accounts
      .get(address)
      .then((acc) => live && setInfo({ key, address, balance: parseTokenAccountData(acc).amount }))
      .catch(() => live && setInfo({ key, address, balance: null }));
    return () => {
      live = false;
    };
  }, [thru, owner, mint, key]);

  return info?.key === key ? info : null;
}

export async function openUsdAccountCall(thru: Thru, owner: string, mint: string, account: string): Promise<WalletCall> {
  const proof = (await thru.proofs.generate({ address: account, proofType: 1 })).proof;
  return {
    program: PROGRAM.token,
    readWrite: [account],
    readOnly: [mint],
    stateUnits: 1,
    label: "Open a THRUSD account",
    build: (at) =>
      createInitializeAccountInstruction({
        tokenAccountBytes: decodeAddress(account),
        mintAccountBytes: decodeAddress(mint),
        ownerAccountBytes: decodeAddress(owner),
        seedBytes: new Uint8Array(32),
        stateProof: proof,
      })({ getAccountIndex: (bytes: Uint8Array) => at(encodeAddress(bytes)) }),
  };
}

/** THRU leaves a wallet through whichever program owns it. */
export async function nativePayProgram(thru: Thru, owner: string) {
  const acc = await thru.accounts.get(owner);
  return acc.meta?.owner?.toThruFmt() === PROGRAM.eoa ? PROGRAM.eoa : PROGRAM.wallet;
}
