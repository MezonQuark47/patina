"use client";

import { useSyncExternalStore } from "react";

const everySecond = (tick: () => void) => {
  const id = setInterval(tick, 1_000);
  return () => clearInterval(id);
};
const nowSecond = () => Math.floor(Date.now() / 1_000) * 1_000;
const noClock = () => null;

/** Wall time, ticking once a second in the browser and absent on the server. */
export function useNow() {
  return useSyncExternalStore(everySecond, nowSecond, noClock);
}

export function remaining(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1_000));
  const d = Math.floor(total / 86_400);
  const h = Math.floor((total % 86_400) / 3_600);
  const m = Math.floor((total % 3_600) / 60);
  const sec = total % 60;
  if (d) return `${d}d ${h}h ${m}m`;
  if (h) return `${h}h ${m}m ${String(sec).padStart(2, "0")}s`;
  return `${m}m ${String(sec).padStart(2, "0")}s`;
}

/** Time left until `at`, to the second; `done` once it has passed. */
export function Countdown({ at, done = "now" }: { at: number | null; done?: string }) {
  const now = useNow();
  if (at === null || now === null) return null;
  return <time dateTime={new Date(at).toISOString()}>{at > now ? remaining(at - now) : done}</time>;
}
