import type { Metadata } from "next";

import { getChainClock, getConfig } from "@/chain/server";
import { DropForm } from "@/components/studio/DropForm";
import { uploadsEnabled } from "@/lib/pinata";

export const metadata: Metadata = { title: "Launch a drop" };
export const dynamic = "force-dynamic";

export default async function DropSetupPage({ searchParams }: PageProps<"/studio/drop">) {
  const [{ c }, config, clock] = await Promise.all([searchParams, getConfig().catch(() => null), getChainClock().catch(() => null)]);
  return (
    <main>
      <DropForm uploads={uploadsEnabled()} usdMint={config?.usdMint ?? null} clock={clock} initial={typeof c === "string" ? c : null} />
    </main>
  );
}
