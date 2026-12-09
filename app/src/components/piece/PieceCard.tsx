import Link from "next/link";

import { fromRaw } from "@/chain/amount";
import type { Currency } from "@/chain/network";
import type { Piece } from "@/chain/server";
import { AddToCart } from "@/components/cart/AddToCart";
import { Until } from "@/components/shell/Ago";
import { accession } from "@/lib/format";
import { Artwork } from "./Artwork";
import s from "./PieceCard.module.css";

type Props = {
  piece: Piece;
  price?: string;
  currency?: Currency;
  /** Set for a live listing; shows the cart toggle to everyone but the seller. */
  seller?: string;
  note?: string;
  rank?: number;
  tone?: "ink" | "bone";
  /** Set while the piece is up for auction; shows the leading bid (or reserve) and the time left. */
  auction?: { bid: string; reserve: string; currency: Currency; endsAt: number | null } | null;
};

export function pieceName(piece: Piece) {
  return piece.meta.name ?? `Untitled no. ${piece.id}`;
}

export function PieceCard({ piece, price, currency, seller, note, rank, tone = "ink", auction }: Props) {
  const name = pieceName(piece);
  const bidIn = auction && auction.bid !== "0";
  return (
    <article className={s.card} data-tone={tone}>
      <Link href={`/item/${piece.address}`} className={s.hit}>
        <div className={s.frame}>
          <Artwork meta={piece.meta} address={piece.address} alt={name} size={520} />
          {auction && (
            <span className={s.hammer}>
              <Until at={auction.endsAt} open="Auction" done="Bidding closed" />
            </span>
          )}
        </div>
        <div className={s.label}>
          <span className={s.acc}>{accession(piece.mint, piece.id)}</span>
          {rank ? (
            <span className={s.cur}>Rank {rank}</span>
          ) : auction ? (
            <span className={s.cur}>{note ?? (bidIn ? "Leading bid" : "Reserve")}</span>
          ) : (
            currency && <span className={s.cur}>{currency}</span>
          )}
          <h3 className={s.name}>{name}</h3>
          <span className={s.coll}>{piece.meta.collection ?? "Unnamed collection"}</span>
          {auction ? (
            <span className={s.price}>
              {fromRaw(BigInt(bidIn ? auction.bid : auction.reserve), auction.currency)} <small>{auction.currency}</small>
            </span>
          ) : price && currency ? (
            <span className={s.price}>
              {fromRaw(BigInt(price), currency)} <small>{currency}</small>
            </span>
          ) : (
            note && <span className={s.note}>{note}</span>
          )}
        </div>
      </Link>
      {seller && price && currency && (
        <AddToCart
          variant="chip"
          item={{
            nft: piece.address,
            mint: piece.mint,
            name,
            collection: piece.meta.collection,
            image: piece.meta.image,
            plate: piece.meta.plate,
            price,
            currency,
            seller,
          }}
        />
      )}
    </article>
  );
}
