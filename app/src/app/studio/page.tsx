import type { Metadata } from "next";

import { getChainClock, getConfig } from "@/chain/server";
import { Studio } from "@/components/studio/Studio";
import { uploadsEnabled } from "@/lib/pinata";
import { Colophon } from "@/components/shell/Colophon";
import { PageHead } from "@/components/shell/PageHead";

export const metadata: Metadata = { title: "Create" };
export const dynamic = "force-dynamic";

export default async function CreatePage() {
  const [config, clock] = await Promise.all([getConfig().catch(() => null), getChainClock().catch(() => null)]);
  return (
    <>
      <PageHead title="Create">
        <p>
          Create a collection and mint into it: one piece, a few copies of the same work, or a drop that collectors mint from themselves. Upload your own
          image, or generate artwork from a seed that renders the same way everywhere, so the whole item lives on chain.
        </p>
      </PageHead>
      <main style={{ maxWidth: "var(--max)", margin: "0 auto" }}>
        <Studio usdMint={config?.usdMint ?? null} clock={clock} uploads={uploadsEnabled()} />
      </main>
      <Colophon />
    </>
  );
}
