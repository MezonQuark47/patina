"use client";

import { useEffect, useState } from "react";
import { deriveTokenAccountAddress, parseTokenAccountData } from "@thru/programs/token";

import { PROGRAM } from "@/chain/network";
import { readAccount } from "./read";
import { useSession } from "./useSession";

export { openUsdAccountCall } from "./trade";

export type UsdAccount = { address: string; balance: bigint | null };

/** The holder's THRUSD token account for the market's mint; balance is null until it exists. */
export function useUsdAccount(owner: string | null, mint: string | null | undefined, tick = 0) {
  const { thru } = useSession();
  const [info, setInfo] = useState<(UsdAccount & { key: string }) | null>(null);
  const key = `${owner}:${mint}:${tick}`;

  useEffect(() => {
    if (!thru || !owner || !mint) return;
    const address = deriveTokenAccountAddress(thru, owner, mint, PROGRAM.token).address;
    let live = true;
    // Only a missing account means there is none; a read that keeps failing leaves it unknown.
    readAccount(thru, address)
      .then((acc) => live && setInfo({ key, address, balance: acc ? parseTokenAccountData(acc).amount : null }))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [thru, owner, mint, key]);

  return info?.key === key ? info : null;
}
