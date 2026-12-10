import "server-only";

import type { Currency } from "./network";
import type { MarketRow } from "./server";

export type Pair = { THRU: string | null; THRUSD: string | null };
export type Range = "1d" | "7d" | "30d" | "all";
export const RANGES: Range[] = ["1d", "7d", "30d", "all"];

const DAY = 86_400_000;
const SPAN: Record<Range, number> = { "1d": DAY, "7d": 7 * DAY, "30d": 30 * DAY, all: Infinity };
const CURRENCIES: Currency[] = ["THRUSD", "THRU"];

export type Sale = { at: number; price: string; currency: Currency; nft: string };
export type FloorStep = { at: number; floor: string | null };

export type Window = {
  volume: Pair;
  sales: number;
  /** Percent change of the floor across the window, per currency; null when either end had no floor. */
  change: { THRU: number | null; THRUSD: number | null };
};

export type Analytics = {
  /** When the figures were taken; windows end here. */
  now: number;
  sales: Sale[];
  floor: Record<Currency, FloorStep[]>;
  windows: Record<Range, Window>;
};

const sum = (values: bigint[]) => values.reduce((a, b) => a + b, 0n);
const min = (values: bigint[]) => (values.length ? values.reduce((a, b) => (b < a ? b : a)) : null);

/**
 * A collection's market history, rebuilt from the program's events alone.
 * Asks are replayed in order (list, reprice, delist, sale) so the floor at any
 * moment is the cheapest ask still standing then, the same rule the live
 * floor uses. Auctions are left out of the floor, as on other marketplaces.
 */
export function analyse(events: MarketRow[], nfts: Set<string>, current: Pair, now = Date.now()): Analytics {
  const rows = events.filter((e) => nfts.has(e.nft) && e.at !== null).sort((a, b) => a.at! - b.at!);

  const asks = new Map<string, { price: bigint; currency: Currency }>();
  const floor: Analytics["floor"] = { THRU: [], THRUSD: [] };
  const sales: Sale[] = [];

  for (const e of rows) {
    if ((e.kind === "listed" || e.kind === "repriced") && e.currency) asks.set(e.nft, { price: BigInt(e.price), currency: e.currency });
    else if (e.kind === "withdrawn" || e.kind === "sold") asks.delete(e.nft);
    if (e.kind === "sold" && e.currency) sales.push({ at: e.at!, price: e.price, currency: e.currency, nft: e.nft });

    for (const c of CURRENCIES) {
      const value = min([...asks.values()].filter((a) => a.currency === c).map((a) => a.price));
      const text = value === null ? null : value.toString();
      const steps = floor[c];
      if (steps.length ? steps[steps.length - 1].floor !== text : text !== null) steps.push({ at: e.at!, floor: text });
    }
  }

  // The live floor is read from open listing accounts; it wins over the replay
  // where the two disagree (a piece pulled by its collection's authority, say).
  for (const c of CURRENCIES) {
    const steps = floor[c];
    const last = steps.length ? steps[steps.length - 1].floor : null;
    if (last !== current[c]) steps.push({ at: now, floor: current[c] });
  }

  const floorAt = (c: Currency, at: number) => {
    let value: string | null = null;
    for (const s of floor[c]) {
      if (s.at > at) break;
      value = s.floor;
    }
    return value;
  };
  // A collection younger than the window is measured from its first floor instead.
  const firstFloor = (c: Currency, after = -Infinity) => floor[c].find((s) => s.at >= after && s.floor !== null)?.floor ?? null;

  const windows = Object.fromEntries(
    RANGES.map((range) => {
      const since = now - SPAN[range];
      const inside = sales.filter((s) => s.at >= since);
      const change = Object.fromEntries(
        CURRENCIES.map((c) => {
          const then = range === "all" ? firstFloor(c) : (floorAt(c, since) ?? firstFloor(c, since));
          const nowFloor = current[c];
          if (!then || !nowFloor || then === "0") return [c, null];
          return [c, ((Number(nowFloor) - Number(then)) / Number(then)) * 100];
        }),
      ) as Window["change"];
      const volume = Object.fromEntries(
        CURRENCIES.map((c) => [c, sum(inside.filter((s) => s.currency === c).map((s) => BigInt(s.price))).toString()]),
      ) as Pair;
      return [range, { volume, sales: inside.length, change }];
    }),
  ) as Record<Range, Window>;

  return { now, sales, floor, windows };
}
