"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";

import type { LiveRow } from "@/chain/live";

type Status = "connecting" | "live" | "down";
type Listener = (row: LiveRow) => void;
type Batch = { nfts: Set<string>; mint: string | null; owner: string | null };
type Live = { status: Status; subscribe: (fn: Listener) => () => void };

const LiveContext = createContext<Live | null>(null);

/** One EventSource per tab, shared by everything that wants market events. */
export function LiveProvider({ children }: { children: ReactNode }) {
  const listeners = useRef(new Set<Listener>());
  const [status, setStatus] = useState<Status>("connecting");
  const batch = useRef<Batch | null>(null);

  useEffect(() => {
    // The server keeps the busy views in a cache every instance shares, and only a
    // route handler may clear it. So the tab asks the refresh route once per burst
    // of events, before the pages that listen re-render (they wait at least 0.7 s).
    const flush = () => {
      const b = batch.current;
      batch.current = null;
      if (!b) return;
      fetch("/api/refresh", { method: "POST", body: JSON.stringify({ nfts: [...b.nfts].slice(0, 24), mint: b.mint, owner: b.owner }) }).catch(() => undefined);
    };
    const queue = (row: LiveRow) => {
      if (!batch.current) {
        batch.current = { nfts: new Set(), mint: null, owner: null };
        setTimeout(flush, 250);
      }
      batch.current.nfts.add(row.nft);
      batch.current.mint ??= row.piece?.mint ?? null;
      batch.current.owner ??= row.actor;
    };

    const source = new EventSource("/api/live");
    source.onopen = () => setStatus("live");
    // The browser reconnects on its own; this only reports the gap.
    source.onerror = () => setStatus("down");
    source.onmessage = (msg) => {
      let row: LiveRow;
      try {
        row = JSON.parse(msg.data);
      } catch {
        return;
      }
      queue(row);
      for (const fn of listeners.current) fn(row);
    };
    return () => source.close();
  }, []);

  const subscribe = useCallback((fn: Listener) => {
    listeners.current.add(fn);
    return () => {
      listeners.current.delete(fn);
    };
  }, []);

  return <LiveContext.Provider value={{ status, subscribe }}>{children}</LiveContext.Provider>;
}

export function useLiveStatus(): Status {
  return useContext(LiveContext)?.status ?? "down";
}

/** Calls the latest `fn` for every market event, without resubscribing when it changes. */
export function useLive(fn: Listener) {
  const live = useContext(LiveContext);
  const latest = useRef(fn);
  useEffect(() => {
    latest.current = fn;
  });
  useEffect(() => live?.subscribe((row) => latest.current(row)), [live]);
}
