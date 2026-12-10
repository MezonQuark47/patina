"use client";

import { useCallback } from "react";

import type { Currency } from "@/chain/network";
import { cleanText } from "@/chain/metadata";
import { localStore } from "@/lib/local-store";

export type PriceAlert = { price: string; currency: Currency };
export type Followed = { mint: string; name: string; alert: PriceAlert | null };

const ADDRESS = /^ta[A-Za-z0-9_-]{44}$/;
const RAW = /^\d{1,20}$/;
const EMPTY: Followed[] = [];

function parse(raw: unknown): Followed[] {
  if (!Array.isArray(raw)) return EMPTY;
  return raw
    .filter((f): f is Record<string, unknown> => Boolean(f) && typeof f === "object" && typeof f.mint === "string" && ADDRESS.test(f.mint))
    .map((f) => {
      const a = f.alert as Record<string, unknown> | null | undefined;
      const alert =
        a && typeof a.price === "string" && RAW.test(a.price) && (a.currency === "THRU" || a.currency === "THRUSD")
          ? { price: a.price, currency: a.currency as Currency }
          : null;
      return { mint: f.mint as string, name: cleanText(typeof f.name === "string" ? f.name : "", 80) ?? "Collection", alert };
    })
    .slice(0, 100);
}

const store = localStore("patina.followed", parse, EMPTY);

/** Collections this browser follows, each with an optional price alert. Nothing about it leaves the device. */
export function useFollowed() {
  const list = store.useValue();
  const get = useCallback((mint: string) => list.find((f) => f.mint === mint) ?? null, [list]);
  const follow = useCallback((mint: string, name: string, alert: PriceAlert | null = null) => {
    const rest = store.read().filter((f) => f.mint !== mint);
    store.write([{ mint, name, alert }, ...rest]);
  }, []);
  const unfollow = useCallback((mint: string) => store.write(store.read().filter((f) => f.mint !== mint)), []);
  return { list, get, follow, unfollow };
}
