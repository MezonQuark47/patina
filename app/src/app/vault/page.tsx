import type { Metadata } from "next";

import { getConfig } from "@/chain/server";
import { Colophon } from "@/components/shell/Colophon";
import { PageHead } from "@/components/shell/PageHead";
import { Vault } from "@/components/vault/Vault";

export const metadata: Metadata = { title: "Vault" };
export const dynamic = "force-dynamic";

export default async function VaultPage() {
  const config = await getConfig().catch(() => null);
  return (
    <>
      <main>
        <PageHead
          index="03"
          kicker="The vault"
          title={
            <>
              Your <em>vault</em>
            </>
          }
        >
          <p>What your wallet holds on betanet: both metals, the pieces you own, the ones on the shelf, and the collections you opened.</p>
        </PageHead>
        <Vault usdMint={config?.usdMint ?? null} />
      </main>
      <Colophon />
    </>
  );
}
