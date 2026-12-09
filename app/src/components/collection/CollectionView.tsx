"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import type { ActivityRow, CollectionDetail, CollectionItem } from "@/chain/server";
import { ActivityList } from "@/components/activity/ActivityList";
import { PieceCard } from "@/components/piece/PieceCard";
import { Avatar } from "@/components/shell/Avatar";
import { short } from "@/lib/format";
import { Sweep } from "./Sweep";
import s from "./CollectionView.module.css";

type Tab = "items" | "activity" | "holders";
type Sort = "number" | "rarity" | "low" | "high";

const priceKey = (i: CollectionItem) => (i.listing ? BigInt(i.listing.price) : null);

export function CollectionView({ detail, activity }: { detail: CollectionDetail; activity: ActivityRow[] }) {
  const [tab, setTab] = useState<Tab>("items");
  const [onlyListed, setOnlyListed] = useState(false);
  const [sort, setSort] = useState<Sort>("number");
  const [picked, setPicked] = useState<Record<string, Set<string>>>({});

  const toggle = (type: string, value: string) =>
    setPicked((prev) => {
      const next = new Set(prev[type]);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      return { ...prev, [type]: next };
    });

  const items = useMemo(() => {
    const active = Object.entries(picked).filter(([, values]) => values.size);
    const filtered = detail.items.filter(
      (i) =>
        (!onlyListed || i.listing || i.auction) &&
        active.every(([type, values]) => i.traits.some((t) => t.type === type && values.has(t.value))),
    );
    return [...filtered].sort((a, b) => {
      if (sort === "rarity") return a.rank - b.rank;
      if (sort === "number") return Number(a.id) - Number(b.id);
      const pa = priceKey(a);
      const pb = priceKey(b);
      if (pa === null || pb === null) return pa === pb ? 0 : pa === null ? 1 : -1;
      if (a.listing!.currency !== b.listing!.currency) return a.listing!.currency === "THRU" ? -1 : 1;
      const d = pa - pb;
      return (sort === "low" ? 1 : -1) * (d > 0n ? 1 : d < 0n ? -1 : 0);
    });
  }, [detail.items, onlyListed, picked, sort]);

  const holders = useMemo(() => {
    const counts = new Map<string, number>();
    for (const i of detail.items) counts.set(i.holder, (counts.get(i.holder) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [detail.items]);

  const traitTypes = Object.entries(detail.traits);
  const anyPicked = Object.values(picked).some((v) => v.size);

  return (
    <section className={s.view}>
      <div className={s.tabs} role="tablist">
        {(
          [
            ["items", "Pieces", detail.items.length],
            ["activity", "Activity", activity.length],
            ["holders", "Holders", holders.length],
          ] as const
        ).map(([key, label, n]) => (
          <button key={key} role="tab" aria-selected={tab === key} onClick={() => setTab(key)}>
            {label} <sup>{n}</sup>
          </button>
        ))}
      </div>

      {tab === "items" && (
        <div className={s.items}>
          <aside className={s.filters}>
            <div className={s.group}>
              <p className={s.k}>Status</p>
              <label className={s.check}>
                <input type="checkbox" checked={onlyListed} onChange={(e) => setOnlyListed(e.target.checked)} />
                <span>Only for sale</span>
              </label>
            </div>
            {traitTypes.map(([type, values]) => (
              <div key={type} className={s.group}>
                <p className={s.k}>{type}</p>
                {Object.entries(values)
                  .sort((a, b) => b[1] - a[1])
                  .map(([value, count]) => (
                    <label key={value} className={s.check}>
                      <input type="checkbox" checked={picked[type]?.has(value) ?? false} onChange={() => toggle(type, value)} />
                      <span>{value}</span>
                      <small>
                        {count} · {Math.round((count / detail.items.length) * 100)}%
                      </small>
                    </label>
                  ))}
              </div>
            ))}
            {anyPicked && (
              <button className={s.clear} onClick={() => setPicked({})}>
                Clear traits
              </button>
            )}
          </aside>

          <div>
            <Sweep items={detail.items} />
            <div className={s.bar}>
              <span className={s.count}>
                {items.length} of {detail.items.length}
              </span>
              <label className={s.sort}>
                <span>Order</span>
                <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
                  <option value="number">Number</option>
                  <option value="rarity">Rarest first</option>
                  <option value="low">Price, low to high</option>
                  <option value="high">Price, high to low</option>
                </select>
              </label>
            </div>
            {items.length ? (
              <div className={s.grid}>
                {items.map((i) => (
                  <PieceCard
                    key={i.address}
                    piece={i}
                    rank={i.rank}
                    price={i.listing?.price}
                    currency={i.listing?.currency}
                    seller={i.listing?.seller}
                    auction={i.auction}
                    note={i.listing ? undefined : "Not listed"}
                  />
                ))}
              </div>
            ) : (
              <p className={s.empty}>No piece matches those traits.</p>
            )}
          </div>
        </div>
      )}

      {tab === "activity" && <ActivityList rows={activity} empty="No trades in this collection yet." />}

      {tab === "holders" && (
        <ol className={s.holders}>
          {holders.map(([address, count], i) => (
            <li key={address}>
              <span className={s.pos}>{String(i + 1).padStart(2, "0")}</span>
              <Link href={`/u/${address}`} className={s.who}>
                <Avatar address={address} size={30} />
                {short(address, 8, 6)}
              </Link>
              <span className={s.bar2}>
                <i style={{ width: `${(count / detail.items.length) * 100}%` }} />
              </span>
              <span className={s.n}>
                {count} <small>{Math.round((count / detail.items.length) * 100)}%</small>
              </span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
