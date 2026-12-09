import type { Metadata } from "next";

import { getAuctions, getCollections, getOpenListings, getRecentSales } from "@/chain/server";
import { AuctionShelf } from "@/components/market/AuctionShelf";
import { CollectionStrip } from "@/components/market/CollectionStrip";
import { MarketGrid } from "@/components/market/MarketGrid";
import { Colophon } from "@/components/shell/Colophon";
import { PageHead } from "@/components/shell/PageHead";
import { LiveRefresh } from "@/live/LiveRefresh";

export const metadata: Metadata = { title: "Market" };
export const dynamic = "force-dynamic";

export default async function MarketPage() {
  const [listings, sold, collections, auctions] = await Promise.all([
    getOpenListings().catch(() => []),
    getRecentSales().catch(() => []),
    getCollections().catch(() => []),
    getAuctions().catch(() => []),
  ]);

  return (
    <>
      <LiveRefresh kinds={["listed", "repriced", "withdrawn", "sold", "auctioned", "bid", "unsold"]} />
      <main>
        <PageHead
          index="01"
          kicker="The market"
          title={
            <>
              On the <em>shelf</em>
            </>
          }
        >
          <p>
            Every piece on the shelf is held by its own listing account and can be bought outright, in the currency the
            seller chose. Pieces under the hammer go to the highest bid when the clock runs out.
          </p>
        </PageHead>
        <CollectionStrip collections={collections} />
        <AuctionShelf auctions={auctions} />
        <MarketGrid listings={listings} soldCount={sold.reduce((n, l) => n + Number(l.sales), 0)} />
      </main>
      <Colophon />
    </>
  );
}
