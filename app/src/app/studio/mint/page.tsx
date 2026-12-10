import type { Metadata } from "next";

import { MintItem } from "@/components/studio/MintItem";
import { uploadsEnabled } from "@/lib/pinata";

export const metadata: Metadata = { title: "Mint an item" };
export const dynamic = "force-dynamic";

export default async function MintPage({ searchParams }: PageProps<"/studio/mint">) {
  const { c } = await searchParams;
  return (
    <main>
      <MintItem uploads={uploadsEnabled()} initial={typeof c === "string" ? c : null} />
    </main>
  );
}
