import type { Metadata } from "next";

import { getConfig } from "@/chain/server";
import { Colophon } from "@/components/shell/Colophon";
import { PageHead } from "@/components/shell/PageHead";
import { Vault } from "@/components/vault/Vault";

export const metadata: Metadata = { title: "My account" };
export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const config = await getConfig().catch(() => null);
  return (
    <>
      <PageHead title="My account">
        <p>Your balances, the NFTs you own, your listings, auctions and offers, and the collections you&apos;ve created.</p>
      </PageHead>
      <main style={{ maxWidth: "var(--max)", margin: "0 auto" }}>
        <Vault usdMint={config?.usdMint ?? null} />
      </main>
      <Colophon />
    </>
  );
}
