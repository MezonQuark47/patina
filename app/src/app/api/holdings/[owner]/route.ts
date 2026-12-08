import { getHoldings } from "@/chain/server";
import { allow, isAddress, tooMany } from "@/lib/limit";

export async function GET(req: Request, ctx: RouteContext<"/api/holdings/[owner]">) {
  const { owner } = await ctx.params;
  if (!isAddress(owner)) return Response.json({ error: "Not a Thru address" }, { status: 400 });
  if (!allow(req, "holdings", 30)) return tooMany();

  try {
    return Response.json(await getHoldings(owner), { headers: { "cache-control": "no-store" } });
  } catch {
    return Response.json({ error: "Could not reach betanet" }, { status: 502 });
  }
}
