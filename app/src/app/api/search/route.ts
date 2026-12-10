import { getCollection, getCollections } from "@/chain/server";
import { allow, isAddress, tooMany } from "@/lib/limit";

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");

export async function GET(req: Request) {
  if (!allow(req, "search", 90)) return tooMany();
  const q = norm((new URL(req.url).searchParams.get("q") ?? "").trim()).slice(0, 80);
  if (q.length < 2) return Response.json({ collections: [], items: [], account: null });

  try {
    const collections = await getCollections();
    const details = await Promise.all(collections.map((c) => getCollection(c.address).catch(() => null)));

    const matchedCollections = collections
      .filter((c) => norm(c.name ?? "").includes(q) || c.address.toLowerCase() === q)
      .slice(0, 5)
      .map((c) => ({
        address: c.address,
        name: c.name,
        listed: c.listed,
        floor: c.floor,
        verified: details.find((d) => d?.address === c.address)?.verified ?? false,
        cover: { address: c.cover.address, meta: c.cover.meta },
      }));

    const items = details
      .flatMap((d) => d?.items ?? [])
      .filter((i) => norm(i.meta.name ?? "").includes(q) || i.address.toLowerCase() === q)
      .slice(0, 6)
      .map((i) => ({
        address: i.address,
        name: i.meta.name,
        id: i.id,
        collection: i.meta.collection,
        verified: i.verified,
        meta: i.meta,
        listing: i.listing ? { price: i.listing.price, currency: i.listing.currency } : null,
      }));

    const raw = (new URL(req.url).searchParams.get("q") ?? "").trim();
    const account = isAddress(raw) ? raw : null;

    return Response.json({ collections: matchedCollections, items, account }, { headers: { "cache-control": "no-store" } });
  } catch {
    return Response.json({ error: "Could not reach betanet" }, { status: 502 });
  }
}
