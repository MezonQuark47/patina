"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { DECIMALS, type Currency } from "@/chain/network";
import type { AuctionView, ListingView, Piece } from "@/chain/server";
import { PieceCard } from "@/components/piece/PieceCard";
import { Verified } from "@/components/shell/Verified";
import { Select } from "@/components/shell/Select";
import s from "./ExploreGrid.module.css";

type Status = "buy" | "auction";
type Sort = "recent" | "low" | "high" | "ending";
type Density = "large" | "small";

type Row = {
  key: string;
  piece: Piece;
  status: Status;
  price: string;
  currency: Currency;
  slot: bigint;
  seller?: string;
  auction?: { bid: string; reserve: string; currency: Currency; endsAt: number | null };
  last?: { price: string; currency: Currency } | null;
};

const cmp = (a: bigint, b: bigint) => (a > b ? 1 : a < b ? -1 : 0);

function rowsOf(listings: ListingView[], auctions: AuctionView[]): Row[] {
  const fixed = listings.map<Row>((l) => ({
    key: l.address,
    piece: l.piece,
    status: "buy",
    price: l.price,
    currency: l.currency,
    slot: BigInt(l.listedSlot || "0"),
    seller: l.seller,
    last: BigInt(l.sales || "0") > 0n ? { price: l.lastPrice, currency: l.lastCurrency } : null,
  }));
  const live = auctions
    .filter((a) => a.held && !a.ended)
    .map<Row>((a) => ({
      key: a.address,
      piece: a.piece,
      status: "auction",
      price: a.bid !== "0" ? a.bid : a.reserve,
      currency: a.currency,
      slot: BigInt(a.startSlot || "0"),
      auction: { bid: a.bid, reserve: a.reserve, currency: a.currency, endsAt: a.endsAt },
    }));
  return [...live, ...fixed];
}

/**
 * A typed bound in an item's own currency. Unlike a listing price it may be
 * any size and any precision: extra decimals are cut, and a figure past the
 * largest possible price simply excludes everything, rather than the filter
 * quietly switching itself off.
 */
const parse = (value: string, currency: Currency): bigint | null => {
  const clean = value.trim().replace(/[,_\s]/g, "");
  if (!clean || !/^\d*\.?\d*$/.test(clean) || clean === ".") return null;
  const [whole = "", frac = ""] = clean.split(".");
  const decimals = DECIMALS[currency];
  return BigInt(whole || "0") * 10n ** BigInt(decimals) + BigInt(frac.slice(0, decimals).padEnd(decimals, "0") || "0");
};

const invalid = (value: string) => Boolean(value.trim()) && !/^\d*\.?\d*$/.test(value.trim().replace(/[,_\s]/g, ""));

export function ExploreGrid({ listings, auctions }: { listings: ListingView[]; auctions: AuctionView[] }) {
  const all = useMemo(() => rowsOf(listings, auctions), [listings, auctions]);
  const [open, setOpen] = useState(true);
  const [status, setStatus] = useState<Set<Status>>(new Set());
  const [currency, setCurrency] = useState<Currency | null>(null);
  const [min, setMin] = useState("");
  const [max, setMax] = useState("");
  const [colls, setColls] = useState<Set<string>>(new Set());
  const [query, setQuery] = useState("");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sort, setSort] = useState<Sort>("recent");
  const [density, setDensity] = useState<Density>("large");

  const collections = useMemo(() => {
    const map = new Map<string, { name: string; count: number }>();
    for (const r of all) {
      const cur = map.get(r.piece.mint);
      map.set(r.piece.mint, { name: r.piece.meta.collection ?? "Untitled collection", count: (cur?.count ?? 0) + 1 });
    }
    return [...map.entries()].sort((a, b) => b[1].count - a[1].count);
  }, [all]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = all.filter((r) => {
      if (status.size && !status.has(r.status)) return false;
      if (currency && r.currency !== currency) return false;
      if (colls.size && !colls.has(r.piece.mint)) return false;
      if (verifiedOnly && !r.piece.verified) return false;
      const lo = parse(min, r.currency);
      const hi = parse(max, r.currency);
      const p = BigInt(r.price);
      if (lo !== null && p < lo) return false;
      if (hi !== null && p > hi) return false;
      if (q && ![r.piece.meta.name, r.piece.meta.collection, r.piece.id].some((v) => v?.toLowerCase().includes(q))) return false;
      return true;
    });
    return filtered.sort((a, b) => {
      if (sort === "recent") return cmp(b.slot, a.slot);
      if (sort === "ending") {
        if (a.status !== b.status) return a.status === "auction" ? -1 : 1;
        return (a.auction?.endsAt ?? Infinity) - (b.auction?.endsAt ?? Infinity);
      }
      // Prices in different currencies are not comparable, so they are grouped first.
      if (a.currency !== b.currency) return a.currency === "THRUSD" ? -1 : 1;
      const d = cmp(BigInt(a.price), BigInt(b.price));
      return sort === "low" ? d : -d;
    });
  }, [all, status, currency, colls, min, max, query, sort, verifiedOnly]);

  const toggle = <T,>(set: Set<T>, value: T, update: (s: Set<T>) => void) => {
    const next = new Set(set);
    if (next.has(value)) next.delete(value);
    else next.add(value);
    update(next);
  };

  const chips = [
    ...[...status].map((v) => ({ key: `s-${v}`, label: v === "buy" ? "Buy now" : "On auction", clear: () => toggle(status, v, setStatus) })),
    ...(verifiedOnly ? [{ key: "v", label: "Verified only", clear: () => setVerifiedOnly(false) }] : []),
    ...(currency ? [{ key: "c", label: currency, clear: () => setCurrency(null) }] : []),
    ...(min || max ? [{ key: "p", label: `Price ${min || "0"} – ${max || "∞"}`, clear: () => (setMin(""), setMax("")) }] : []),
    ...[...colls].map((m) => ({ key: `m-${m}`, label: collections.find(([a]) => a === m)?.[1].name ?? "Collection", clear: () => toggle(colls, m, setColls) })),
  ];
  const clearAll = () => {
    setStatus(new Set());
    setCurrency(null);
    setMin("");
    setMax("");
    setColls(new Set());
    setVerifiedOnly(false);
  };

  return (
    <section className={s.explore}>
      <div className={s.toolbar}>
        <button className={s.filterBtn} onClick={() => setOpen((v) => !v)} aria-expanded={open}>
          <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden>
            <path d="M3 5h14M6 10h8M8.5 15h3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
          Filters
        </button>
        <span className={s.count}>
          {rows.length} {rows.length === 1 ? "item" : "items"}
        </span>
        <label className={s.search}>
          <span className="sr-only">Search items</span>
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name or token ID" />
        </label>
        <div className={s.sort}>
          <Select
            label="Sort by"
            className={s.sortTrigger}
            value={sort}
            onChange={setSort}
            options={[
              { value: "recent", label: "Recently listed" },
              { value: "low", label: "Price: low to high" },
              { value: "high", label: "Price: high to low" },
              { value: "ending", label: "Ending soon" },
            ]}
          />
        </div>
        <div className={s.density} role="radiogroup" aria-label="Card size">
          {(["large", "small"] as const).map((d) => (
            <button key={d} role="radio" aria-checked={density === d} onClick={() => setDensity(d)} aria-label={d === "large" ? "Large cards" : "Small cards"}>
              <svg viewBox="0 0 20 20" width="16" height="16" aria-hidden>
                {d === "large" ? (
                  <path d="M3 3h6v6H3zM11 3h6v6h-6zM3 11h6v6H3zM11 11h6v6h-6z" fill="currentColor" />
                ) : (
                  <path d="M3 3h3.5v3.5H3zM8.25 3h3.5v3.5h-3.5zM13.5 3H17v3.5h-3.5zM3 8.25h3.5v3.5H3zM8.25 8.25h3.5v3.5h-3.5zM13.5 8.25H17v3.5h-3.5zM3 13.5h3.5V17H3zM8.25 13.5h3.5V17h-3.5zM13.5 13.5H17V17h-3.5z" fill="currentColor" />
                )}
              </svg>
            </button>
          ))}
        </div>
      </div>

      <div className={s.body} data-filters={open}>
        {open && (
          <aside className={s.sidebar}>
            <div className={s.group}>
              <p className={s.k}>Status</p>
              <div className={s.pills}>
                {(
                  [
                    ["buy", "Buy now"],
                    ["auction", "On auction"],
                  ] as const
                ).map(([v, label]) => (
                  <button key={v} aria-pressed={status.has(v)} onClick={() => toggle(status, v, setStatus)}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <label className={s.toggle}>
              <span>
                <Verified size={15} /> Verified collections only
              </span>
              <input type="checkbox" role="switch" checked={verifiedOnly} onChange={(e) => setVerifiedOnly(e.target.checked)} />
            </label>
            <div className={s.group}>
              <p className={s.k}>Currency</p>
              <div className={s.pills}>
                {(["THRUSD", "THRU"] as const).map((c) => (
                  <button key={c} aria-pressed={currency === c} onClick={() => setCurrency(currency === c ? null : c)}>
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <div className={s.group}>
              <p className={s.k}>Price</p>
              <div className={s.range}>
                <input inputMode="decimal" value={min} onChange={(e) => setMin(e.target.value)} placeholder="Min" aria-label="Minimum price" aria-invalid={invalid(min)} />
                <span>to</span>
                <input inputMode="decimal" value={max} onChange={(e) => setMax(e.target.value)} placeholder="Max" aria-label="Maximum price" aria-invalid={invalid(max)} />
              </div>
              <p className={s.hint} data-error={invalid(min) || invalid(max) || undefined}>
                {invalid(min) || invalid(max) ? "Enter a positive number, like 12.5." : `In each item's own currency${currency ? `, ${currency} only` : ""}.`}
              </p>
            </div>
            {collections.length > 0 && (
              <div className={s.group}>
                <p className={s.k}>Collections</p>
                {collections.map(([mint, c]) => (
                  <label key={mint} className={s.check}>
                    <input type="checkbox" checked={colls.has(mint)} onChange={() => toggle(colls, mint, setColls)} />
                    <span>{c.name}</span>
                    <small>{c.count}</small>
                  </label>
                ))}
              </div>
            )}
          </aside>
        )}

        <div className={s.results}>
          {chips.length > 0 && (
            <div className={s.chips}>
              {chips.map((c) => (
                <button key={c.key} onClick={c.clear}>
                  {c.label} <i aria-hidden>×</i>
                </button>
              ))}
              <button className={s.clear} onClick={clearAll}>
                Clear all
              </button>
            </div>
          )}
          {rows.length ? (
            <div className={s.grid} data-density={density}>
              {rows.map((r) => (
                <PieceCard
                  key={r.key}
                  piece={r.piece}
                  price={r.status === "buy" ? r.price : undefined}
                  currency={r.status === "buy" ? r.currency : undefined}
                  seller={r.seller}
                  auction={r.auction}
                  last={r.last}
                />
              ))}
            </div>
          ) : (
            <div className={s.empty}>
              <p>{all.length ? "No items match these filters." : "Nothing is listed right now."}</p>
              {all.length ? (
                <button onClick={clearAll}>Clear filters</button>
              ) : (
                <Link href="/studio">Create a collection and list your first NFT</Link>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
