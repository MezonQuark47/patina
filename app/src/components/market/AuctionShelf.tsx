import type { AuctionView } from "@/chain/server";
import { PieceCard } from "@/components/piece/PieceCard";
import s from "./AuctionShelf.module.css";

/** Live auctions, the ones closing soonest first. */
export function AuctionShelf({ auctions: all }: { auctions: AuctionView[] }) {
  // An item its collection took back, with nobody's money on it, is nothing to show.
  const auctions = all.filter((a) => (a.held || a.bid !== "0") && !a.ended).sort((a, b) => (a.endsAt ?? Infinity) - (b.endsAt ?? Infinity));
  if (!auctions.length) return null;
  return (
    <section className={s.shelf} id="auctions" aria-labelledby="auctions-title">
      <header className={s.head}>
        <h2 id="auctions-title" className={s.title}>
          Live auctions <span className={s.dot} aria-hidden />
        </h2>
        <p className={s.k}>
          {auctions.length} {auctions.length === 1 ? "auction" : "auctions"} · outbid bids are refunded automatically
        </p>
      </header>
      <div className={s.row}>
        {auctions.map((a) => (
          <div key={a.address} className={s.cell}>
            <PieceCard piece={a.piece} auction={{ bid: a.bid, reserve: a.reserve, currency: a.currency, endsAt: a.endsAt }} />
          </div>
        ))}
      </div>
    </section>
  );
}
