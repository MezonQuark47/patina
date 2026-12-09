"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { fromRaw } from "@/chain/amount";
import type { Currency } from "@/chain/network";
import type { ListingView } from "@/chain/server";
import { PieceCard } from "@/components/piece/PieceCard";
import s from "./MarketGrid.module.css";

type Sort = "recent" | "low" | "high";

const floor = (rows: ListingView[], currency: Currency) => {
  const prices = rows.filter((r) => r.currency === currency).map((r) => BigInt(r.price));
  return prices.length ? prices.reduce((a, b) => (b < a ? b : a)) : null;
};

export function MarketGrid({ listings, soldCount }: { listings: ListingView[]; soldCount: number }) {
  const [currency, setCurrency] = useState<Currency | "ALL">("ALL");
  const [sort, setSort] = useState<Sort>("recent");
  const [query, setQuery] = useState("");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = listings.filter((l) => {
      if (currency !== "ALL" && l.currency !== currency) return false;
      if (!q) return true;
      return [l.piece.meta.name, l.piece.meta.collection, l.seller, l.nft].some((v) => v?.toLowerCase().includes(q));
    });
    if (sort === "recent") return filtered;
    // Prices in different metals are not comparable, so group by metal first.
    return [...filtered].sort((a, b) => {
      if (a.currency !== b.currency) return a.currency === "THRU" ? -1 : 1;
      const d = BigInt(a.price) - BigInt(b.price);
      return (sort === "low" ? 1 : -1) * (d > 0n ? 1 : d < 0n ? -1 : 0);
    });
  }, [listings, currency, sort, query]);

  const thruFloor = floor(listings, "THRU");
  const usdFloor = floor(listings, "THRUSD");

  return (
    <section className={s.wrap}>
      <dl className={s.stats}>
        <div>
          <dt>On the shelf</dt>
          <dd>{listings.length}</dd>
        </div>
        <div>
          <dt>Floor · THRU</dt>
          <dd>{thruFloor !== null ? fromRaw(thruFloor, "THRU") : "—"}</dd>
        </div>
        <div>
          <dt>Floor · THRUSD</dt>
          <dd>{usdFloor !== null ? fromRaw(usdFloor, "THRUSD") : "—"}</dd>
        </div>
        <div>
          <dt>Sales recorded</dt>
          <dd>{soldCount}</dd>
        </div>
      </dl>

      <div className={s.bar}>
        <div className={s.segment} role="radiogroup" aria-label="Currency">
          {(["ALL", "THRU", "THRUSD"] as const).map((c) => (
            <button key={c} role="radio" aria-checked={currency === c} onClick={() => setCurrency(c)}>
              {c === "ALL" ? "Both metals" : c}
            </button>
          ))}
        </div>
        <label className={s.search}>
          <span className="sr-only">Search</span>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name, collection or address" />
        </label>
        <label className={s.sort}>
          <span>Order</span>
          <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
            <option value="recent">Newest first</option>
            <option value="low">Price, low to high</option>
            <option value="high">Price, high to low</option>
          </select>
        </label>
      </div>

      {rows.length ? (
        <div className={s.grid}>
          {rows.map((l) => (
            <PieceCard key={l.address} piece={l.piece} price={l.price} currency={l.currency} seller={l.seller} />
          ))}
        </div>
      ) : (
        <div className={s.empty}>
          <p>{listings.length ? "Nothing matches that." : "Nothing is listed at the moment."}</p>
          <Link href="/studio">Cast a plate and list it →</Link>
        </div>
      )}
    </section>
  );
}
