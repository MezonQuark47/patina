import { getPiecesByAddress } from "@/chain/server";
import { allow, isAddress, tooMany } from "@/lib/limit";

export async function GET(req: Request) {
  if (!(await allow(req, "pieces", 30))) return tooMany();
  const ids = (new URL(req.url).searchParams.get("ids") ?? "").split(",").filter(isAddress).slice(0, 24);
  if (!ids.length) return Response.json([]);
  try {
    return Response.json(await getPiecesByAddress(ids), { headers: { "cache-control": "no-store" } });
  } catch {
    return Response.json({ error: "Could not reach betanet" }, { status: 502 });
  }
}
