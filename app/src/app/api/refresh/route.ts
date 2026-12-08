import { forget } from "@/chain/server";
import { allow, isAddress, tooMany } from "@/lib/limit";

/** Called after a confirmed transaction so the next read is not served stale. */
export async function POST(req: Request) {
  if (!allow(req, "refresh", 20)) return tooMany();
  const body = (await req.json().catch(() => ({}))) as { nft?: string; owner?: string };

  const keys: string[] = [];
  if (body.nft && isAddress(body.nft)) keys.push(`piece:${body.nft}`, `detail:${body.nft}`);
  if (body.owner && isAddress(body.owner)) keys.push(`holdings:${body.owner}`);
  forget(...keys);
  return new Response(null, { status: 204 });
}
