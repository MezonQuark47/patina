"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

import type { LiveRow } from "@/chain/live";
import { useLive } from "./LiveProvider";

/**
 * Re-renders the server page when a market event touches what it shows. The
 * event can arrive a moment before the changed accounts read back new, so the
 * page refreshes once straight away and once more after that gap. A burst of
 * events (a sweep, a bidding war) collapses into one pair.
 */
export function LiveRefresh({ nft, mint, kinds }: { nft?: string; mint?: string; kinds?: LiveRow["kind"][] }) {
  const router = useRouter();
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const clear = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };
  useEffect(() => clear, []);

  useLive((row) => {
    if (nft && row.nft !== nft) return;
    if (mint && row.piece?.mint !== mint) return;
    if (kinds && !kinds.includes(row.kind)) return;
    clear();
    timers.current = [setTimeout(() => router.refresh(), 700), setTimeout(() => router.refresh(), 3_500)];
  });

  return null;
}
