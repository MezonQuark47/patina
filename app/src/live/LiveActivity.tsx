"use client";

import { useMemo, useState } from "react";

import type { LiveRow } from "@/chain/live";
import type { ActivityRow } from "@/chain/server";
import { ActivityList } from "@/components/activity/ActivityList";
import { useLive } from "./LiveProvider";

const keyOf = (r: ActivityRow) => `${r.signature}-${r.kind}-${r.nft}`;

/** The ledger as the server rendered it, with events that land afterwards slotted in on top. */
export function LiveActivity({ rows, empty }: { rows: ActivityRow[]; empty?: string }) {
  const [arrived, setArrived] = useState<LiveRow[]>([]);

  useLive((row) => setArrived((prev) => (prev.some((r) => r.id === row.id) ? prev : [row, ...prev].slice(0, 100))));

  const merged = useMemo(() => {
    const known = new Set(rows.map(keyOf));
    return [...arrived.filter((r) => !known.has(keyOf(r))), ...rows];
  }, [arrived, rows]);
  const fresh = useMemo(() => new Set(arrived.map(keyOf)), [arrived]);

  return <ActivityList rows={merged} empty={empty} fresh={fresh} />;
}
