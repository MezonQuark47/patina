import type { AuctionView } from "@/chain/server";
import { PieceCard } from "@/components/piece/PieceCard";
import s from "./AuctionShelf.module.css";

/** Live auctions, soonest to close first, ahead of the fixed-price shelf. */
export function AuctionShelf({ auctions: all }: { auctions: AuctionView[] }) {
  // A piece its collection took back, with nobody's money on it, is nothing to show.
  const auctions = all.filter((a) => a.held || a.bid !== "0");
  if (!auctions.length) return null;
  return (
    <section className={s.shelf} aria-labelledby="hammer">
      <header className={s.head}>
        <h2 id="hammer" className={s.title}>
          Under the <em>hammer</em>
        </h2>
        <p className={s.k}>
          {auctions.length} {auctions.length === 1 ? "auction" : "auctions"} · bids wait in the vault
        </p>
      </header>
      <div className={s.grid}>
        {auctions.map((a) => (
          <PieceCard
            key={a.address}
            piece={a.piece}
            auction={{ bid: a.bid, reserve: a.reserve, currency: a.currency, endsAt: a.endsAt }}
          />
        ))}
      </div>
    </section>
  );
}
