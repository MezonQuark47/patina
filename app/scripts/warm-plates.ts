/**
 * Asks a deployed site for every current plate at every size once, so its CDN
 * holds them all and no visitor waits for one to be drawn. Plates minted
 * later are drawn on their first view.
 *
 *   npm run warm:plates -- https://patinaa.vercel.app
 */
import { getCollectionPieces, getCollections } from "../src/chain/server";
import { PLATE_SEED, PLATE_WIDTHS } from "../src/lib/plate-sizes";

async function main() {
  const site = (process.argv[2] ?? "").replace(/\/$/, "");
  if (!/^https?:\/\//.test(site)) throw new Error("Pass the site's address, e.g. https://patinaa.vercel.app");

  const seeds = new Set<string>();
  for (const c of await getCollections()) {
    for (const p of await getCollectionPieces(c.address)) seeds.add(p.meta.plate ?? p.address);
  }
  const urls = [...seeds].filter((s) => PLATE_SEED.test(s)).flatMap((s) => PLATE_WIDTHS.map((w) => `${site}/plate/${s}?w=${w}`));
  console.log(`${seeds.size} plates, ${urls.length} images`);

  let done = 0;
  let failed = 0;
  const worker = async () => {
    while (urls.length) {
      const url = urls.shift()!;
      // One more try for a request the busy server dropped.
      const res = (await fetch(url).catch(() => null)) ?? (await fetch(url).catch(() => null));
      if (!res?.ok) {
        failed++;
        console.log(`  failed ${res?.status ?? "no answer"}: ${url}`);
      }
      await res?.arrayBuffer().catch(() => undefined);
      if (++done % 20 === 0) console.log(`  ${done} done`);
    }
  };
  await Promise.all(Array.from({ length: 6 }, worker));
  console.log(`Warmed ${done - failed}, failed ${failed}.`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
