"use client";

import { useSyncExternalStore } from "react";

const everySlot = (cb: () => void) => {
  const id = setInterval(cb, 120);
  return () => clearInterval(id);
};
const nothing = () => null;

/**
 * Chain height extrapolated from the height read on the server. Thru slots are
 * steady enough that this stays within a few slots of the real tip for a visit.
 */
export function BlockClock({ height, msPerSlot, loadedAt }: { height: string | null; msPerSlot: number; loadedAt: number }) {
  const now = useSyncExternalStore(everySlot, () => Math.floor(Date.now() / 120), nothing);
  if (!height) return <>—</>;
  const base = Number(height);
  const value = now === null ? base : base + Math.max(0, Math.floor((now * 120 - loadedAt) / msPerSlot));
  return <>{value.toLocaleString("en-US")}</>;
}
