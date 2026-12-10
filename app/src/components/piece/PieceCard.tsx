import Link from "next/link";
import type { ReactNode } from "react";

import { fromRaw } from "@/chain/amount";
import type { Currency } from "@/chain/network";
import type { Piece } from "@/chain/server";
import { AddToCart } from "@/components/cart/AddToCart";
import { Until } from "@/components/shell/Ago";
import { Verified } from "@/components/shell/Verified";
import { Artwork } from "./Artwork";
import s from "./PieceCard.module.css";

type Props = {
  piece: Piece;
  price?: string;
  currency?: Currency;
  /** Set for a live listing; shows Buy now and the cart button to everyone but the seller. */
  seller?: string;
  /** Shown in place of a price, e.g. "Not listed". */
  note?: string;
  rank?: number;
  /** Set while the item is up for auction; shows the top bid (or reserve) and the time left. */
  auction?: { bid: string; reserve: string; currency: Currency; endsAt: number | null } | null;
  /** Previous sale, shown under the price when known. */
  last?: { price: string; currency: Currency } | null;
  /** A small control pinned to the artwork's top-left corner, outside the card's link. */
  corner?: ReactNode;
};

export function pieceName(piece: Piece) {
  return piece.meta.name ?? `#${piece.id}`;
}

export function PieceCard({ piece, price, currency, seller, note, rank, auction, last, corner }: Props) {
  const name = pieceName(piece);
  const bidIn = auction && auction.bid !== "0";
  const forSale = Boolean(seller && price && currency);

  let label = note ?? "Not listed";
  let value: string | null = null;
  let unit: Currency | null = null;
  if (auction) {
    label = bidIn ? "Top bid" : "Reserve";
    value = fromRaw(BigInt(bidIn ? auction.bid : auction.reserve), auction.currency);
    unit = auction.currency;
  } else if (price && currency) {
    label = "Price";
    value = fromRaw(BigInt(price), currency);
    unit = currency;
  }

  return (
    <article className={s.card} data-sale={forSale || undefined}>
      <Link href={`/item/${piece.address}`} className={s.hit}>
        <div className={s.media}>
          <Artwork meta={piece.meta} address={piece.address} alt={name} size={520} />
          {auction && (
            <span className={s.timer}>
              <i aria-hidden />
              <Until at={auction.endsAt} open="Live auction" done="Auction ended" />
            </span>
          )}
          {rank ? <span className={s.rank}>#{rank}</span> : null}
        </div>
        <div className={s.body}>
          <span className={s.coll}>
            {piece.meta.collection ?? "Untitled collection"}
            {piece.verified && <Verified size={13} />}
          </span>
          <h3 className={s.name}>{name}</h3>
          <div className={s.price}>
            <span className={s.label}>{label}</span>
            {value && unit && (
              <b>
                {value} <small>{unit}</small>
              </b>
            )}
          </div>
          {last && (
            <span className={s.last}>
              Last sale {fromRaw(BigInt(last.price), last.currency)} {last.currency}
            </span>
          )}
        </div>
      </Link>
      {corner && <div className={s.corner}>{corner}</div>}
      {forSale && (
        <div className={s.actions}>
          <Link href={`/item/${piece.address}`} className={s.buy}>
            Buy now
          </Link>
          <AddToCart
            variant="icon"
            item={{
              nft: piece.address,
              mint: piece.mint,
              name,
              collection: piece.meta.collection,
              image: piece.meta.image,
              media: piece.meta.media ?? null,
              plate: piece.meta.plate,
              price: price!,
              currency: currency!,
              seller: seller!,
            }}
          />
        </div>
      )}
    </article>
  );
}
