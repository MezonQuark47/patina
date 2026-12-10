import type { Metadata } from "next";

import { getConfig } from "@/chain/server";
import { NewCollection } from "@/components/studio/NewCollection";

export const metadata: Metadata = { title: "New collection" };
export const dynamic = "force-dynamic";

export default async function NewCollectionPage({ searchParams }: PageProps<"/studio/collection">) {
  const [{ next }, config] = await Promise.all([searchParams, getConfig().catch(() => null)]);
  const then = next === "mint" || next === "drop" ? next : null;
  return (
    <main>
      <NewCollection usdMint={config?.usdMint ?? null} next={then} />
    </main>
  );
}
