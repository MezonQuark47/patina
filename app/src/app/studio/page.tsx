import type { Metadata } from "next";

import { getConfig } from "@/chain/server";
import { Studio } from "@/components/studio/Studio";
import { Colophon } from "@/components/shell/Colophon";
import { PageHead } from "@/components/shell/PageHead";

export const metadata: Metadata = { title: "Create" };
export const dynamic = "force-dynamic";

export default async function CreatePage() {
  const config = await getConfig().catch(() => null);
  return (
    <>
      <PageHead title="Create">
        <p>
          Create a collection, then mint NFTs into it. Use your own image, or generate artwork from a seed that renders the same
          way everywhere, so the whole item lives on chain.
        </p>
      </PageHead>
      <main style={{ maxWidth: "var(--max)", margin: "0 auto" }}>
        <Studio usdMint={config?.usdMint ?? null} />
      </main>
      <Colophon />
    </>
  );
}
