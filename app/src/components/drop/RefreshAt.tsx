"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

/** Longest timer browsers keep; past it the page can be reloaded by hand. */
const MAX_TIMER = 2 ** 31 - 1;

/**
 * Re-renders the page just after the next of these moments passes, so a drop
 * that opens, moves to its public sale or ends while someone is looking at it
 * shows the new phase and price without a reload.
 */
export function RefreshAt({ times }: { times: (number | null)[] }) {
  const router = useRouter();
  const key = times.join(",");

  useEffect(() => {
    const now = Date.now();
    const next = key
      .split(",")
      .map(Number)
      .filter((t) => t > now)
      .sort((a, b) => a - b)[0];
    if (next === undefined || next - now > MAX_TIMER) return;
    // A moment after the estimate, so the chain has passed the slot by the time the page reads it.
    const id = setTimeout(() => router.refresh(), next - now + 2_500);
    return () => clearTimeout(id);
  }, [key, router]);

  return null;
}
