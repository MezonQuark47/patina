import { getChainClock, getHeight, marketEvents } from "@/chain/server";
import { Vitrine, type ChainPulse } from "@/components/landing/vitrine/Vitrine";
import { Colophon } from "@/components/shell/Colophon";

export const dynamic = "force-dynamic";

const DAY_MS = 24 * 60 * 60 * 1000;

/** Distinct market transactions in the last day; the page doesn't wait more than a moment for them. */
async function settledToday(): Promise<number | null> {
  const rows = await Promise.race([marketEvents(), new Promise<null>((r) => setTimeout(() => r(null), 2_500))]).catch(() => null);
  if (!rows) return null;
  const since = Date.now() - DAY_MS;
  return new Set(rows.filter((r) => r.at !== null && r.at >= since).map((r) => r.signature)).size;
}

async function pulse(): Promise<ChainPulse> {
  const [height, clock, settled] = await Promise.all([getHeight().catch(() => null), getChainClock().catch(() => null), settledToday()]);
  return { height: height ?? clock?.height ?? null, msPerSlot: clock?.msPerSlot ?? 150, loadedAt: Date.now(), settled };
}

export default async function Home() {
  const chain = await pulse();
  return (
    <>
      <main>
        <Vitrine chain={chain} />
      </main>
      <Colophon />
    </>
  );
}
