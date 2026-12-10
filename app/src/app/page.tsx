import { getChainClock, getHeight } from "@/chain/server";
import { Vitrine, type ChainPulse } from "@/components/landing/vitrine/Vitrine";
import { Colophon } from "@/components/shell/Colophon";

export const dynamic = "force-dynamic";

async function pulse(): Promise<ChainPulse> {
  const [height, clock] = await Promise.all([getHeight().catch(() => null), getChainClock().catch(() => null)]);
  return { height: height ?? clock?.height ?? null, msPerSlot: clock?.msPerSlot ?? 150, loadedAt: Date.now() };
}

export default async function Home() {
  const chain = await pulse();
  return (
    <>
      <main>
        <Vitrine chain={chain} />
      </main>
      <Colophon large />
    </>
  );
}
