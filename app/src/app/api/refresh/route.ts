import { forgetTrade } from "@/chain/server";
import { allow, isAddress, tooMany } from "@/lib/limit";

/** Called after a confirmed transaction so the next read is not served stale. */
export async function POST(req: Request) {
  if (!(await allow(req, "refresh", 20))) return tooMany();
  const body = (await req.json().catch(() => ({}))) as { nft?: string; nfts?: unknown; owner?: string; mint?: string };

  const nfts = [body.nft, ...(Array.isArray(body.nfts) ? body.nfts.slice(0, 24) : [])].filter(
    (n): n is string => typeof n === "string" && isAddress(n),
  );
  forgetTrade({
    nfts,
    owner: body.owner && isAddress(body.owner) ? body.owner : null,
    mint: body.mint && isAddress(body.mint) ? body.mint : null,
  });
  return new Response(null, { status: 204 });
}
