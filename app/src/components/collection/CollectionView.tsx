"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import type { Analytics as AnalyticsData } from "@/chain/analytics";
import type { ActivityRow, CollectionDetail, CollectionItem } from "@/chain/server";
import { ActivityList } from "@/components/activity/ActivityList";
import { PieceCard } from "@/components/piece/PieceCard";
import { Avatar } from "@/components/shell/Avatar";
import { Select } from "@/components/shell/Select";
import { short } from "@/lib/format";
import { pairText } from "@/lib/price";
import { Analytics } from "./Analytics";
import { CollectionOffers, type MarketBits } from "./CollectionOffers";
import { Sweep } from "./Sweep";
import s from "./CollectionView.module.css";

type Tab = "items" | "offers" | "analytics" | "activity" | "holders";
type Sort = "low" | "high" | "rarity" | "number";
type Status = "buy" | "auction";

const priceOf = (i: CollectionItem) => (i.listing ? BigInt(i.listing.price) : i.auction ? BigInt(i.auction.bid !== "0" ? i.auction.bid : i.auction.reserve) : null);
const currencyOf = (i: CollectionItem) => i.listing?.currency ?? i.auction?.currency ?? null;

export function CollectionView({
  detail,
  analytics,
  market,
  activity,
}: {
  detail: CollectionDetail;
  analytics: AnalyticsData;
  market: MarketBits;
  activity: ActivityRow[];
}) {
  const [tab, setTab] = useState<Tab>("items");
  const [status, setStatus] = useState<Set<Status>>(new Set());
  const [sort, setSort] = useState<Sort>("low");
  const [query, setQuery] = useState("");
  const [picked, setPicked] = useState<Record<string, Set<string>>>({});
  const [openTraits, setOpenTraits] = useState<Set<string>>(new Set());

  const toggle = (type: string, value: string) =>
    setPicked((prev) => {
      const next = new Set(prev[type]);
      if (next.has(value)) next.delete(value);
      else next.add(value);
      return { ...prev, [type]: next };
    });

  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    const active = Object.entries(picked).filter(([, values]) => values.size);
    const filtered = detail.items.filter((i) => {
      if (status.size && !((status.has("buy") && i.listing) || (status.has("auction") && i.auction))) return false;
      if (q && !(i.meta.name?.toLowerCase().includes(q) || i.id === q.replace(/^#/, ""))) return false;
      return active.every(([type, values]) => i.traits.some((t) => t.type === type && values.has(t.value)));
    });
    return [...filtered].sort((a, b) => {
      if (sort === "rarity") return a.rank - b.rank;
      if (sort === "number") return Number(a.id) - Number(b.id);
      const pa = priceOf(a);
      const pb = priceOf(b);
      if (pa === null || pb === null) return pa === pb ? Number(a.id) - Number(b.id) : pa === null ? 1 : -1;
      if (currencyOf(a) !== currencyOf(b)) return currencyOf(a) === "THRUSD" ? -1 : 1;
      const d = pa - pb;
      return (sort === "low" ? 1 : -1) * (d > 0n ? 1 : d < 0n ? -1 : 0);
    });
  }, [detail.items, status, picked, sort, query]);

  const holders = useMemo(() => {
    const counts = new Map<string, number>();
    for (const i of detail.items) counts.set(i.holder, (counts.get(i.holder) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [detail.items]);

  const traitTypes = Object.entries(detail.traits);
  const asks = useMemo(() => detail.items.flatMap((i) => (i.listing ? [{ price: i.listing.price, currency: i.listing.currency }] : [])), [detail.items]);
  const names = useMemo(() => Object.fromEntries(detail.items.map((i) => [i.address, i.meta.name ?? `#${i.id}`])), [detail.items]);
  const anyPicked = Object.values(picked).some((v) => v.size);
  const flip = <T,>(set: Set<T>, v: T) => {
    const next = new Set(set);
    if (next.has(v)) next.delete(v);
    else next.add(v);
    return next;
  };

  return (
    <section className={s.view}>
      <div className={s.tabs} role="tablist">
        {(
          [
            ["items", "Items", detail.items.length],
            ["offers", "Offers", detail.offers.length],
            ["analytics", "Analytics", null],
            ["activity", "Activity", activity.length],
            ["holders", "Holders", holders.length],
          ] as const
        ).map(([key, label, n]) => (
          <button key={key} role="tab" aria-selected={tab === key} onClick={() => setTab(key)}>
            {label} {n !== null && <span>{n}</span>}
          </button>
        ))}
      </div>

      {tab === "items" && (
        <div className={s.items}>
          <aside className={s.filters}>
            <div className={s.group}>
              <p className={s.k}>Status</p>
              <div className={s.pills}>
                {(
                  [
                    ["buy", "Buy now"],
                    ["auction", "On auction"],
                  ] as const
                ).map(([v, label]) => (
                  <button key={v} aria-pressed={status.has(v)} onClick={() => setStatus(flip(status, v))}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className={s.group}>
              <div className={s.traitsHead}>
                <p className={s.k}>Traits</p>
                {anyPicked && (
                  <button className={s.clear} onClick={() => setPicked({})}>
                    Clear
                  </button>
                )}
              </div>
              {traitTypes.map(([type, values]) => {
                const open = openTraits.has(type);
                const chosen = picked[type]?.size ?? 0;
                return (
                  <div key={type} className={s.trait}>
                    <button className={s.traitBtn} aria-expanded={open} onClick={() => setOpenTraits(flip(openTraits, type))}>
                      <span>{type}</span>
                      <small>{chosen ? `${chosen} selected` : Object.keys(values).length}</small>
                      <i aria-hidden>{open ? "−" : "+"}</i>
                    </button>
                    {open &&
                      Object.entries(values)
                        .sort((a, b) => b[1] - a[1])
                        .map(([value, count]) => (
                          <label key={value} className={s.check}>
                            <input type="checkbox" checked={picked[type]?.has(value) ?? false} onChange={() => toggle(type, value)} />
                            <span>{value}</span>
                            <small>
                              {count} · {Math.round((count / detail.items.length) * 100)}%
                              {detail.traitFloors[type]?.[value] && <em>Floor {pairText(detail.traitFloors[type][value])}</em>}
                            </small>
                          </label>
                        ))}
                  </div>
                );
              })}
            </div>
          </aside>

          <div className={s.main}>
            <div className={s.bar}>
              <span className={s.count}>
                {items.length} {items.length === 1 ? "item" : "items"}
              </span>
              <label className={s.search}>
                <span className="sr-only">Search this collection</span>
                <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by name or token ID" />
              </label>
              <div className={s.sort}>
                <Select
                  label="Sort by"
                  className={s.sortTrigger}
                  value={sort}
                  onChange={setSort}
                  options={[
                    { value: "low", label: "Price: low to high" },
                    { value: "high", label: "Price: high to low" },
                    { value: "rarity", label: "Rarity: rarest first" },
                    { value: "number", label: "Token ID" },
                  ]}
                />
              </div>
            </div>
            <Sweep items={detail.items} />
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
                  />
                ))}
              </div>
            ) : (
              <p className={s.empty}>No items match these filters.</p>
            )}
          </div>
        </div>
      )}

      {tab === "offers" && <CollectionOffers mint={detail.address} name={detail.name ?? "Untitled collection"} offers={detail.offers} market={market} />}

      {tab === "analytics" && <Analytics data={analytics} asks={asks} names={names} />}

      {tab === "activity" && <ActivityList rows={activity} empty="No activity in this collection yet." />}

      {tab === "holders" && (
        <div className={s.holders} role="table" aria-label="Holders">
          <div className={s.holdHead} role="row">
            <span>#</span>
            <span>Owner</span>
            <span>Owned</span>
            <span>Share</span>
          </div>
          {holders.map(([address, count], i) => (
            <Link key={address} href={`/u/${address}`} className={s.holdRow} role="row">
              <span className={s.pos}>{i + 1}</span>
              <span className={s.who}>
                <Avatar address={address} size={30} />
                {short(address, 8, 6)}
              </span>
              <span className={s.n}>{count}</span>
              <span className={s.share}>
                <i>
                  <i style={{ width: `${(count / detail.items.length) * 100}%` }} />
                </i>
                {Math.round((count / detail.items.length) * 100)}%
              </span>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
