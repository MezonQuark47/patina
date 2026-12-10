import Link from "next/link";

import type { DropView } from "@/chain/server";
import { DropCard } from "./DropCard";
import shelf from "@/components/market/AuctionShelf.module.css";

/** Drops minting now, then the ones about to open. Nothing when there are none. */
export function DropShelf({ drops }: { drops: DropView[] }) {
  const live = drops.filter((d) => d.phase === "public" || d.phase === "allowlist");
  const soon = drops.filter((d) => d.phase === "upcoming").sort((a, b) => (a.startsAt ?? 0) - (b.startsAt ?? 0));
  const shown = [...live, ...soon].slice(0, 8);
  if (!shown.length) return null;
  return (
    <section className={shelf.shelf} aria-labelledby="drops-title">
      <header className={shelf.head}>
        <h2 id="drops-title" className={shelf.title}>
          Drops {live.length > 0 && <span className={shelf.dot} aria-hidden />}
        </h2>
        <p className={shelf.k}>
          {live.length ? `${live.length} minting now` : "Opening soon"} ·{" "}
          <Link href="/drops" style={{ textDecoration: "underline", textUnderlineOffset: 3 }}>
            all drops
          </Link>
        </p>
      </header>
      <div className={shelf.row} style={{ gridAutoColumns: 300 }}>
        {shown.map((d) => (
          <div key={d.address} className={shelf.cell}>
            <DropCard drop={d} />
          </div>
        ))}
      </div>
    </section>
  );
}
