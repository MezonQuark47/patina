import type { Metadata } from "next";
import Link from "next/link";

import { getCollectionRows } from "@/chain/explore";
import { getAuctions, getOpenListings } from "@/chain/server";
import { CollectionTable } from "@/components/explore/CollectionTable";
import { ExploreGrid } from "@/components/explore/ExploreGrid";
import { Featured } from "@/components/explore/Featured";
import { AuctionShelf } from "@/components/market/AuctionShelf";
import { Colophon } from "@/components/shell/Colophon";
import { LiveRefresh } from "@/live/LiveRefresh";
import s from "./market.module.css";

export const metadata: Metadata = { title: "Explore NFTs" };
export const dynamic = "force-dynamic";

export default async function ExplorePage() {
  const [listings, auctions, rows] = await Promise.all([
    getOpenListings().catch(() => []),
    getAuctions().catch(() => []),
    getCollectionRows().catch(() => []),
  ]);

  return (
    <>
      <LiveRefresh kinds={["listed", "repriced", "withdrawn", "sold", "auctioned", "bid", "unsold"]} />
      <main className={s.page}>
        <Featured rows={rows.slice(0, 4)} />

        <section className={s.section}>
          <header className={s.head}>
            <h2 className={s.title}>Trending collections</h2>
            <Link href="/collections" className={s.more}>
              View all
            </Link>
          </header>
          <CollectionTable rows={rows} limit={6} />
        </section>

        <AuctionShelf auctions={auctions} />

        <section className={s.section} id="items">
          <header className={s.head}>
            <h2 className={s.title}>All items</h2>
          </header>
          <ExploreGrid listings={listings} auctions={auctions} />
        </section>
      </main>
      <Colophon />
    </>
  );
}
