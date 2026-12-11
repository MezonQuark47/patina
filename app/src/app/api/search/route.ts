import { getSearchIndex } from "@/chain/explore";
import { allow, isAddress, tooMany } from "@/lib/limit";

const norm = (s: string) => s.toLowerCase().normalize("NFKD").replace(/[̀-ͯ]/g, "");

export async function GET(req: Request) {
  if (!(await allow(req, "search", 90))) return tooMany();
  const raw = (new URL(req.url).searchParams.get("q") ?? "").trim();
  const q = norm(raw).slice(0, 80);
  if (q.length < 2) return Response.json({ collections: [], items: [], account: null });

  try {
    const index = await getSearchIndex();
    const collections = index.collections.filter((c) => norm(c.name ?? "").includes(q) || c.address.toLowerCase() === q).slice(0, 5);
    const items = index.items.filter((i) => norm(i.name ?? "").includes(q) || i.address.toLowerCase() === q).slice(0, 6);
    return Response.json({ collections, items, account: isAddress(raw) ? raw : null }, { headers: { "cache-control": "no-store" } });
  } catch {
    return Response.json({ error: "Could not reach betanet" }, { status: 502 });
  }
}
