"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { fromRaw } from "@/chain/amount";
import { explorer } from "@/chain/network";
import type { ActivityRow } from "@/chain/server";
import { Artwork } from "@/components/piece/Artwork";
import { Ago } from "@/components/shell/Ago";
import { Avatar } from "@/components/shell/Avatar";
import { short, slot } from "@/lib/format";
import s from "./ActivityList.module.css";

const LABEL: Record<ActivityRow["kind"], string> = {
  minted: "Mint",
  listed: "List",
  repriced: "Price change",
  withdrawn: "Delist",
  sold: "Sale",
  offered: "Offer",
  unoffered: "Offer cancelled",
  auctioned: "Auction",
  bid: "Bid",
  unsold: "Auction ended",
  moved: "Transfer",
};

type Filter = "all" | "sold" | "minted" | "listed" | "auctioned" | "offered" | "withdrawn";

export function ActivityList({
  rows,
  filters = true,
  empty = "Nothing has happened here yet.",
  fresh,
}: {
  rows: ActivityRow[];
  filters?: boolean;
  empty?: string;
  /** Rows that arrived live, keyed like the list keys them; they flash once. */
  fresh?: Set<string>;
}) {
  const [kind, setKind] = useState<Filter>("all");

  const shown = useMemo(
    () =>
      rows.filter(
        (r) =>
          kind === "all" ||
          r.kind === kind ||
          (kind === "listed" && r.kind === "repriced") ||
          (kind === "auctioned" && (r.kind === "bid" || r.kind === "unsold")) ||
          (kind === "offered" && r.kind === "unoffered"),
      ),
    [rows, kind],
  );

  return (
    <div className={s.wrap}>
      {filters && (
        <div className={s.filters} role="radiogroup" aria-label="Event type">
          {(
            [
              ["all", "All"],
              ["sold", "Sales"],
              ["minted", "Mints"],
              ["listed", "Listings"],
              ["auctioned", "Auctions & bids"],
              ["offered", "Offers"],
              ["withdrawn", "Delistings"],
            ] as const
          ).map(([key, label]) => (
            <button key={key} role="radio" aria-checked={kind === key} onClick={() => setKind(key)}>
              {label}
            </button>
          ))}
        </div>
      )}

      {shown.length ? (
        <ol className={s.list}>
          <li className={s.headRow} aria-hidden>
            <span>Event</span>
            <span>Item</span>
            <span>Price</span>
            <span>By</span>
            <span>Time</span>
          </li>
          {shown.map((r) => {
            const name = r.piece?.meta.name ?? `Item ${short(r.nft)}`;
            const key = `${r.signature}-${r.kind}-${r.nft}`;
            return (
              <li key={key} className={s.row} data-kind={r.kind} data-fresh={fresh?.has(key) || undefined}>
                <span className={s.kind}>{LABEL[r.kind]}</span>
                <Link href={`/item/${r.nft}`} className={s.piece}>
                  <span className={s.thumb}>{r.piece && <Artwork meta={r.piece.meta} address={r.piece.address} size={120} alt="" />}</span>
                  <span className={s.names}>
                    <b>{name}</b>
                    <small>{r.piece?.meta.collection ?? "Untitled collection"}</small>
                  </span>
                </Link>
                <span className={s.price}>
                  {r.kind === "minted" && r.price === "0" ? (
                    "Free"
                  ) : r.currency ? (
                    <>
                      {fromRaw(BigInt(r.price), r.currency)} <small>{r.currency}</small>
                    </>
                  ) : (
                    "—"
                  )}
                </span>
                <Link href={`/u/${r.actor}`} className={s.actor}>
                  <Avatar address={r.actor} size={22} />
                  <span>{short(r.actor)}</span>
                </Link>
                <a href={explorer.tx(r.signature)} target="_blank" rel="noreferrer" className={s.when}>
                  <Ago at={r.at} fallback={`slot ${slot(r.slot)}`} />
                </a>
              </li>
            );
          })}
        </ol>
      ) : (
        <p className={s.empty}>{empty}</p>
      )}
    </div>
  );
}
