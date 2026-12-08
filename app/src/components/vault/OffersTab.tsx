"use client";

import Link from "next/link";

import { fromRaw } from "@/chain/amount";
import type { OfferWithPiece } from "@/chain/server";
import { Artwork } from "@/components/piece/Artwork";
import { Until } from "@/components/shell/Ago";
import { short } from "@/lib/format";
import s from "./OffersTab.module.css";

function Rows({ rows, verb }: { rows: OfferWithPiece[]; verb: string }) {
  return (
    <ol className={s.list}>
      {rows.map((o) => (
        <li key={o.address}>
          <Link href={`/item/${o.nft}`} className={s.row}>
            <span className={s.thumb}>{o.piece && <Artwork meta={o.piece.meta} address={o.nft} size={120} alt="" />}</span>
            <span className={s.name}>
              <b>{o.piece?.meta.name ?? `Piece ${short(o.nft)}`}</b>
              <small>{o.piece?.meta.collection ?? "Unnamed collection"}</small>
            </span>
            <span className={s.price}>
              {fromRaw(BigInt(o.price), o.currency)} <small>{o.currency}</small>
            </span>
            <span className={s.meta}>
              <Until at={o.expiresAt} />
            </span>
            <span className={s.go}>{verb} →</span>
          </Link>
        </li>
      ))}
    </ol>
  );
}

export function OffersTab({ made, received }: { made: OfferWithPiece[]; received: OfferWithPiece[] }) {
  return (
    <div className={s.wrap}>
      <section>
        <h3 className={s.h3}>
          On your pieces <sup>{received.length}</sup>
        </h3>
        {received.length ? <Rows rows={received} verb="Review" /> : <p className={s.muted}>No one has made an offer on your pieces yet.</p>}
      </section>
      <section>
        <h3 className={s.h3}>
          You offered <sup>{made.length}</sup>
        </h3>
        {made.length ? (
          <Rows rows={made} verb="Manage" />
        ) : (
          <p className={s.muted}>
            No open offers. Any piece in the <Link href="/market">market</Link> takes one, listed or not.
          </p>
        )}
      </section>
    </div>
  );
}
