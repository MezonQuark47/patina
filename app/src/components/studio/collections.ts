"use client";

import { useMemo, useState } from "react";

import { PIECES_PER_COLLECTION } from "@/chain/network";
import type { HeldCollection } from "@/chain/server";
import { isAddress } from "@/lib/address";
import { short } from "@/lib/format";
import { useHoldings } from "@/wallet/useHoldings";

const NAMES_KEY = "patina.collection-names";

function readNames(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(NAMES_KEY) ?? "{}");
  } catch {
    return {};
  }
}

/** The browser keeps the name a collection was created with, until it is named on chain. */
export function rememberCollection(mint: string, name: string) {
  try {
    localStorage.setItem(NAMES_KEY, JSON.stringify({ ...readNames(), [mint]: name }));
  } catch {}
}

export type MyCollection = HeldCollection & { label: string; room: number };

/** The wallet's collections, with a name to show for each and the room each has left on betanet. */
export function useMyCollections(address: string | null) {
  const [names] = useState<Record<string, string>>(() => (typeof window === "undefined" ? {} : readNames()));
  const { data, loading, reload } = useHoldings(address, Object.keys(names));
  const collections = useMemo<MyCollection[]>(
    () =>
      (data?.collections ?? []).map((c) => ({
        ...c,
        label: c.name ?? names[c.address] ?? `Collection ${short(c.address)}`,
        room: Math.max(0, PIECES_PER_COLLECTION - Number(c.nextId)),
      })),
    [data, names],
  );
  return { collections, loading, reload };
}

/** The collection a page was opened for (?c=), if the wallet runs it. */
export function pickInitial(collections: MyCollection[], wanted: string | null, usable: (c: MyCollection) => boolean = () => true) {
  const asked = wanted && isAddress(wanted) ? collections.find((c) => c.address === wanted) : null;
  return asked ?? collections.find(usable) ?? collections[0] ?? null;
}
