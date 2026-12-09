import type { Metadata } from "next";

import { getActivity } from "@/chain/server";
import { ActivityList } from "@/components/activity/ActivityList";
import { Colophon } from "@/components/shell/Colophon";
import { PageHead } from "@/components/shell/PageHead";
import s from "./page.module.css";

export const metadata: Metadata = { title: "Activity" };
export const dynamic = "force-dynamic";

export default async function ActivityPage() {
  const rows = await getActivity().catch(() => []);
  const sales = rows.filter((r) => r.kind === "sold").length;

  return (
    <>
      <main>
        <PageHead
          index="02"
          kicker="The ledger"
          title={
            <>
              What <em>moved</em>
            </>
          }
        >
          <p>
            Every listing, bid, price change, withdrawal and sale on Patina, read straight from the market program&rsquo;s
            history on betanet. {sales ? `${sales} sales in the latest ${rows.length} events.` : ""}
          </p>
        </PageHead>
        <section className={s.body}>
          <ActivityList rows={rows} empty="The ledger is empty so far." />
        </section>
      </main>
      <Colophon />
    </>
  );
}
