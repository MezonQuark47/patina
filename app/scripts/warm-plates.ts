/**
 * Asks a deployed site for every current plate at every size once, so its CDN
 * holds them all and no visitor waits for one to be drawn. Plates minted
 * later are drawn on their first view.
 *
 *   npm run warm:plates -- https://patinaa.vercel.app
 *
 * The plate route only draws addresses the site signed with its own key, so
 * the addresses come from the site's pieces API rather than from this machine.
 */
import { getCollectionPieces, getCollections } from "../src/chain/server";
import { PLATE_WIDTHS } from "../src/lib/plate-sizes";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const BATCH = 24;

/** A request the site turned away for load is asked again once it says it is free. */
async function get(url: string, tries = 6): Promise<Response | null> {
  for (let i = 0; i < tries; i++) {
    const res = await fetch(url).catch(() => null);
    if (res && res.status !== 429 && res.status !== 503) return res;
    await res?.arrayBuffer().catch(() => undefined);
    await sleep(Number(res?.headers.get("retry-after") ?? 5) * 1000);
  }
  return null;
}

async function main() {
  const site = (process.argv[2] ?? "").replace(/\/$/, "");
  if (!/^https?:\/\//.test(site)) throw new Error("Pass the site's address, e.g. https://patinaa.vercel.app");

  const addresses = new Set<string>();
  for (const c of await getCollections()) for (const p of await getCollectionPieces(c.address)) addresses.add(p.address);

  const plates = new Set<string>();
  const ids = [...addresses];
  for (let i = 0; i < ids.length; i += BATCH) {
    const res = await get(`${site}/api/pieces?ids=${ids.slice(i, i + BATCH).join(",")}`);
    const pieces = res?.ok ? ((await res.json()) as { meta?: { plateSrc?: string | null } }[]) : [];
    for (const p of pieces) if (p?.meta?.plateSrc) plates.add(p.meta.plateSrc);
  }
  const urls = [...plates].flatMap((src) => PLATE_WIDTHS.map((w) => `${site}${src}&w=${w}`));
  console.log(`${addresses.size} pieces, ${plates.size} plates, ${urls.length} images`);

  let done = 0;
  let failed = 0;
  // Two at a time: the route draws two at once per instance and limits each caller per minute.
  const worker = async () => {
    while (urls.length) {
      const url = urls.shift()!;
      const res = await get(url);
      if (!res?.ok) {
        failed++;
        console.log(`  failed ${res?.status ?? "no answer"}: ${url}`);
      }
      await res?.arrayBuffer().catch(() => undefined);
      if (++done % 20 === 0) console.log(`  ${done} done`);
    }
  };
  await Promise.all(Array.from({ length: 2 }, worker));
  console.log(`Warmed ${done - failed}, failed ${failed}.`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
