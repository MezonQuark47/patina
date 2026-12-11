"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import type { Range } from "@/chain/analytics";
import type { CollectionRow } from "@/chain/explore";
import { HISTORY_NOTE } from "@/chain/network";
import { Artwork } from "@/components/piece/Artwork";
import { Verified } from "@/components/shell/Verified";
import { pairText, type Pair } from "@/lib/price";
import { Change } from "./Change";
import s from "./CollectionTable.module.css";

type Key = "volume" | "floor" | "change" | "sales" | "listed" | "owners" | "minted";
type Mode = "trending" | "movers";

const RANGE_LABEL: Record<Range, string> = { "1d": "1d", "7d": "7d", "30d": "30d", all: "All" };

const dollars = (p: Pair) => (p.THRUSD ? BigInt(p.THRUSD) : 0n);
const thru = (p: Pair) => (p.THRU ? BigInt(p.THRU) : 0n);

/** Compares in dollars first, THRU second: the two are never added together. */
function byPair(a: Pair, b: Pair) {
  const d = dollars(a) - dollars(b);
  if (d !== 0n) return d > 0n ? 1 : -1;
  const t = thru(a) - thru(b);
  return t > 0n ? 1 : t < 0n ? -1 : 0;
}

const volumeIn = (c: CollectionRow, range: Range): Pair => c.windows?.[range].volume ?? (range === "all" ? c.volume : { THRU: null, THRUSD: null });
const salesIn = (c: CollectionRow, range: Range) => c.windows?.[range].sales ?? (range === "all" ? c.sales : 0);

/** The change of whichever floor the row shows: dollars when there is one, THRU otherwise. */
export function floorChange(c: CollectionRow, range: Range) {
  const change = c.windows?.[range].change;
  if (!change) return null;
  return c.floor.THRUSD ? change.THRUSD : change.THRU;
}

export function CollectionTable({ rows, limit }: { rows: CollectionRow[]; limit?: number }) {
  const [range, setRange] = useState<Range>("7d");
  const [mode, setMode] = useState<Mode>("trending");
  const [key, setKey] = useState<Key>("volume");
  const [desc, setDesc] = useState(true);
  const [verifiedOnly, setVerifiedOnly] = useState(false);

  const columns: { key: Key; label: string }[] = [
    { key: "floor", label: "Floor price" },
    { key: "change", label: `Floor ${RANGE_LABEL[range] === "All" ? "change" : RANGE_LABEL[range]}` },
    { key: "volume", label: range === "all" ? "Total volume" : `Volume ${RANGE_LABEL[range]}` },
    { key: "sales", label: "Sales" },
    { key: "listed", label: "Listed" },
    { key: "owners", label: "Owners" },
  ];

  const sorted = useMemo(() => {
    const out = rows.filter((r) => !verifiedOnly || r.verified).sort((a, b) => {
      if (key === "volume") return byPair(volumeIn(a, range), volumeIn(b, range)) || salesIn(a, range) - salesIn(b, range);
      if (key === "floor") return byPair(a.floor, b.floor);
      if (key === "change") return (floorChange(a, range) ?? -Infinity) - (floorChange(b, range) ?? -Infinity);
      if (key === "sales") return salesIn(a, range) - salesIn(b, range);
      return a[key] - b[key];
    });
    if (desc) out.reverse();
    return limit ? out.slice(0, limit) : out;
  }, [rows, key, desc, limit, range, verifiedOnly]);

  const sortBy = (k: Key) => {
    if (k === key) setDesc((d) => !d);
    else {
      setKey(k);
      setDesc(true);
    }
    setMode(k === "change" ? "movers" : "trending");
  };

  const pick = (m: Mode) => {
    setMode(m);
    setKey(m === "movers" ? "change" : "volume");
    setDesc(true);
  };

  if (!rows.length) return <p className={s.empty}>No collections have been listed yet.</p>;

  return (
    <div className={s.block}>
      <div className={s.tools}>
        <div className={s.modes} role="tablist" aria-label="Ranking">
          <button role="tab" aria-selected={mode === "trending"} onClick={() => pick("trending")}>
            Trending
          </button>
          <button role="tab" aria-selected={mode === "movers"} onClick={() => pick("movers")}>
            Top movers
          </button>
        </div>
        <label className={s.only}>
          <input type="checkbox" checked={verifiedOnly} onChange={(e) => setVerifiedOnly(e.target.checked)} />
          <Verified size={15} /> Verified only
        </label>
        <div className={s.ranges} role="radiogroup" aria-label="Time range">
          {(Object.keys(RANGE_LABEL) as Range[]).map((r) => (
            <button key={r} role="radio" aria-checked={range === r} onClick={() => setRange(r)}>
              {RANGE_LABEL[r]}
            </button>
          ))}
        </div>
      </div>
      {range !== "1d" && <p className={s.history}>{HISTORY_NOTE}</p>}

      <div className={s.wrap} role="table" aria-label="Collections">
        <div className={s.head} role="row">
          <span role="columnheader">#</span>
          <span role="columnheader">Collection</span>
          {columns.map((c) => (
            <button
              key={c.key}
              role="columnheader"
              className={s.sortable}
              data-on={key === c.key}
              aria-sort={key === c.key ? (desc ? "descending" : "ascending") : "none"}
              onClick={() => sortBy(c.key)}
            >
              {c.label}
              <i aria-hidden>{key === c.key ? (desc ? "↓" : "↑") : ""}</i>
            </button>
          ))}
        </div>
        {sorted.map((c, i) => (
          <Link key={c.address} href={`/collection/${c.address}`} className={s.row} role="row">
            <span className={s.rank}>{i + 1}</span>
            <span className={s.coll}>
              <span className={s.thumb}>
                <Artwork meta={c.cover.meta} address={c.cover.address} alt="" size={120} />
              </span>
              <b>{c.name ?? "Untitled collection"}</b>
              {c.verified && <Verified size={16} />}
            </span>
            <span className={s.num}>{pairText(c.floor)}</span>
            <span className={s.num}>
              <Change value={floorChange(c, range)} />
            </span>
            <span className={s.num}>{pairText(volumeIn(c, range), "0")}</span>
            <span className={s.num}>{salesIn(c, range)}</span>
            <span className={s.num}>
              {c.listed}
              <small>{c.minted ? ` ${Math.round((c.listed / c.minted) * 100)}%` : ""}</small>
            </span>
            <span className={s.num}>{c.owners}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
