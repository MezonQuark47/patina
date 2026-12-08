import type { Metadata } from "next";

import { getOpenListings, getRecentSales } from "@/chain/server";
import { MarketGrid } from "@/components/market/MarketGrid";
import { Colophon } from "@/components/shell/Colophon";
import { PageHead } from "@/components/shell/PageHead";

export const metadata: Metadata = { title: "Market" };
export const dynamic = "force-dynamic";

export default async function MarketPage() {
  const [listings, sold] = await Promise.all([
    getOpenListings().catch(() => []),
    getRecentSales().catch(() => []),
  ]);

  return (
    <>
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
            Every piece below is held by its own listing account and can be bought outright, in the currency the seller
            chose. Prices are fixed; there is no bidding and no waiting.
          </p>
        </PageHead>
        <MarketGrid listings={listings} soldCount={sold.reduce((n, l) => n + Number(l.sales), 0)} />
      </main>
      <Colophon />
    </>
  );
}
