"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";

import type { LiveRow } from "@/chain/live";

type Status = "connecting" | "live" | "down";
type Listener = (row: LiveRow) => void;
type Live = { status: Status; subscribe: (fn: Listener) => () => void };

const LiveContext = createContext<Live | null>(null);

/** One EventSource per tab, shared by everything that wants market events. */
export function LiveProvider({ children }: { children: ReactNode }) {
  const listeners = useRef(new Set<Listener>());
  const [status, setStatus] = useState<Status>("connecting");

  useEffect(() => {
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
