import { forget } from "@/chain/server";
import { allow, isAddress, tooMany } from "@/lib/limit";

/** Called after a confirmed transaction so the next read is not served stale. */
export async function POST(req: Request) {
  if (!allow(req, "refresh", 20)) return tooMany();
  const body = (await req.json().catch(() => ({}))) as { nft?: string; nfts?: unknown; owner?: string };

  const nfts = [body.nft, ...(Array.isArray(body.nfts) ? body.nfts.slice(0, 24) : [])];
  const keys: string[] = [];
  for (const nft of nfts) if (typeof nft === "string" && isAddress(nft)) keys.push(`piece:${nft}`, `detail:${nft}`);
  if (body.owner && isAddress(body.owner)) keys.push(`holdings:${body.owner}`);
  forget(...keys);
  return new Response(null, { status: 204 });
}
