"use client";

import { useCallback } from "react";

import { localStore } from "@/lib/local-store";

const ADDRESS = /^ta[A-Za-z0-9_-]{44}$/;
const EMPTY: string[] = [];

const store = localStore(
  "patina.hidden",
  (raw) => (Array.isArray(raw) ? raw.filter((v): v is string => typeof v === "string" && ADDRESS.test(v)).slice(0, 500) : EMPTY),
  EMPTY,
);

/**
 * Items the owner has tucked away from their own account view: airdropped
 * spam, test mints, things they would rather not see. Kept in this browser.
 */
export function useHidden() {
  const list = store.useValue();
  const isHidden = useCallback((address: string) => list.includes(address), [list]);
  const toggle = useCallback((address: string) => {
    const now = store.read();
    store.write(now.includes(address) ? now.filter((a) => a !== address) : [address, ...now]);
  }, []);
  return { list, isHidden, toggle };
}
