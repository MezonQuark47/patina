"use client";

import { useCallback, useSyncExternalStore } from "react";

const KEY = "patina.watchlist";
const listeners = new Set<() => void>();
let snapshot: string[] | null = null;

function read(): string[] {
  if (snapshot) return snapshot;
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    snapshot = Array.isArray(parsed) ? parsed.filter((v) => typeof v === "string").slice(0, 200) : [];
  } catch {
    snapshot = [];
  }
  return snapshot;
}

function write(next: string[]) {
  snapshot = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    snapshot = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const EMPTY: string[] = [];

/** Kept in this browser only; nothing about what you watch leaves the device. */
export function useWatchlist() {
  const list = useSyncExternalStore(subscribe, read, () => EMPTY);
  const has = useCallback((address: string) => list.includes(address), [list]);
  const toggle = useCallback(
    (address: string) => write(read().includes(address) ? read().filter((a) => a !== address) : [address, ...read()]),
    [],
  );
  return { list, has, toggle };
}
