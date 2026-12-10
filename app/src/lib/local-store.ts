"use client";

import { useSyncExternalStore } from "react";

/**
 * A value kept in this browser's localStorage and shared by every component
 * that reads it, in this tab and others. Whatever is stored is parsed again on
 * the way in, since anything on the page could have written to that key.
 */
export function localStore<T>(key: string, parse: (raw: unknown) => T, empty: T) {
  const listeners = new Set<() => void>();
  let snapshot: T | null = null;

  const read = (): T => {
    if (snapshot !== null) return snapshot;
    try {
      snapshot = parse(JSON.parse(localStorage.getItem(key) ?? "null"));
    } catch {
      snapshot = empty;
    }
    return snapshot;
  };

  const write = (next: T) => {
    snapshot = next;
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {}
    listeners.forEach((l) => l());
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    const onStorage = (e: StorageEvent) => {
      if (e.key !== key) return;
      snapshot = null;
      listener();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  };

  const useValue = () => useSyncExternalStore(subscribe, read, () => empty);

  return { read, write, useValue };
}
