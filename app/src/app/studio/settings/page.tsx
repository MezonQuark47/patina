import type { Metadata } from "next";

import { getConfig } from "@/chain/server";
import { CollectionManage } from "@/components/studio/CollectionManage";

export const metadata: Metadata = { title: "Collection settings" };
export const dynamic = "force-dynamic";

export default async function CollectionSettingsPage({ searchParams }: PageProps<"/studio/settings">) {
  const [{ c }, config] = await Promise.all([searchParams, getConfig().catch(() => null)]);
  return (
    <main>
      <CollectionManage usdMint={config?.usdMint ?? null} initial={typeof c === "string" ? c : null} />
    </main>
  );
}
