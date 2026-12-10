"use client";

import { useCallback, useEffect, useState } from "react";

import type { Holdings } from "@/chain/server";

type Loaded = { owner: string; data: Holdings | null; error: string | null };

/**
 * `remembered` names collections this browser created, so one that has gone
 * quiet still shows; the server checks each belongs to the wallet.
 */
export function useHoldings(owner: string | null, remembered: string[] = []) {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [tick, setTick] = useState(0);
  const mints = remembered.slice(-20).join(",");

  useEffect(() => {
    if (!owner) return;
    let live = true;
    fetch(`/api/holdings/${owner}${mints ? `?mints=${mints}` : ""}`)
      .then(async (res) => {
        const body = await res.json();
        if (!res.ok) throw new Error(body.error ?? "Could not load your pieces");
        if (live) setLoaded({ owner, data: body as Holdings, error: null });
      })
      .catch((err) => live && setLoaded((prev) => ({ owner, data: prev?.owner === owner ? prev.data : null, error: err.message })));
    return () => {
      live = false;
    };
  }, [owner, mints, tick]);

  const reload = useCallback(async () => {
    if (owner) await fetch("/api/refresh", { method: "POST", body: JSON.stringify({ owner }) });
    setTick((t) => t + 1);
  }, [owner]);

  const mine = owner && loaded?.owner === owner ? loaded : null;
  return { data: mine?.data ?? null, loading: Boolean(owner) && !mine, error: mine?.error ?? null, reload };
}
