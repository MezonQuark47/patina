"use client";

import { useSyncExternalStore } from "react";

const subscribe = (tick: () => void) => {
  const id = setInterval(tick, 30_000);
  return () => clearInterval(id);
};
const bucket = () => Math.floor(Date.now() / 30_000);
const onServer = () => null;

const UNITS: [number, string][] = [
  [60, "s"],
  [60, "m"],
  [24, "h"],
  [30, "d"],
  [12, "mo"],
];

export function ago(ms: number, now = Date.now()) {
  let v = Math.max(0, (now - ms) / 1000);
  if (v < 45) return "just now";
  for (const [size, unit] of UNITS) {
    if (v < size) return `${Math.floor(v)}${unit} ago`;
    v /= size;
  }
  return `${Math.floor(v)}y ago`;
}

/** Relative time, rendered only in the browser so the server and client never disagree. */
export function Ago({ at, fallback }: { at: number | null; fallback?: string }) {
  const tick = useSyncExternalStore(subscribe, bucket, onServer);
  if (at === null) return <>{fallback ?? "—"}</>;
  return (
    <time dateTime={new Date(at).toISOString()} title={tick === null ? undefined : new Date(at).toLocaleString()}>
      {tick === null ? (fallback ?? "") : ago(at)}
    </time>
  );
}

export function left(ms: number, now = Date.now(), done = "expired") {
  const span = ms - now;
  if (span <= 0) return done;
  const h = span / 3_600_000;
  if (h < 1) return `${Math.max(1, Math.round(span / 60_000))}m left`;
  return h < 48 ? `${Math.round(h)}h left` : `${Math.round(h / 24)}d left`;
}

/** Countdown counterpart to Ago, with the same browser-only rendering. */
export function Until({ at, open = "no expiry", done }: { at: number | null; open?: string; done?: string }) {
  const tick = useSyncExternalStore(subscribe, bucket, onServer);
  if (at === null) return <>{open}</>;
  return <time dateTime={new Date(at).toISOString()}>{tick === null ? "" : left(at, tick * 30_000, done)}</time>;
}
