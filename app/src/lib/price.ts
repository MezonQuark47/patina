import { fromRaw } from "@/chain/amount";
import type { Currency } from "@/chain/network";

export type Pair = { THRU: string | null; THRUSD: string | null };

export const money = (raw: string | null | undefined, currency: Currency) => (raw ? fromRaw(BigInt(raw), currency) : null);

/** One readable figure for a per-currency pair, dollars first. */
export function pairText(pair: Pair, empty = "—") {
  if (pair.THRUSD && pair.THRUSD !== "0") return `${fromRaw(BigInt(pair.THRUSD), "THRUSD")} THRUSD`;
  if (pair.THRU && pair.THRU !== "0") return `${fromRaw(BigInt(pair.THRU), "THRU")} THRU`;
  return empty;
}
