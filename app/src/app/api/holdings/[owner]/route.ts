import { collectionsRunBy, getHoldings } from "@/chain/server";
import { allow, isAddress, tooMany } from "@/lib/limit";

/** Collections a browser remembers creating; each is still checked against the chain. */
const MAX_REMEMBERED = 20;

export async function GET(req: Request, ctx: RouteContext<"/api/holdings/[owner]">) {
  const { owner } = await ctx.params;
  if (!isAddress(owner)) return Response.json({ error: "Not a Thru address" }, { status: 400 });
  if (!(await allow(req, "holdings", 30))) return tooMany();
  const remembered = (new URL(req.url).searchParams.get("mints") ?? "").split(",").filter(isAddress).slice(0, MAX_REMEMBERED);

  try {
    const holdings = await getHoldings(owner);
    const have = new Set(holdings.collections.map((c) => c.address));
    const missing = remembered.filter((m) => !have.has(m));
    const more = missing.length ? await collectionsRunBy(owner, missing) : [];
    const body = more.length ? { ...holdings, collections: [...holdings.collections, ...more] } : holdings;
    return Response.json(body, { headers: { "cache-control": "no-store" } });
  } catch {
    return Response.json({ error: "Could not reach betanet" }, { status: 502 });
  }
}
