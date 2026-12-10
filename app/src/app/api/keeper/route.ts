import { timingSafeEqual } from "node:crypto";

import { closeFinished, settleClosed } from "@/chain/keeper";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

/** Only a caller holding CRON_SECRET may spend the keeper's key. */
function authorized(req: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret) return false;
  const given = Buffer.from(req.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/**
 * One keeper pass on a host with no long-running process: closes drops that
 * are over and settles auctions that ended with a bid. A scheduler calls it
 * (the GitHub workflow every few minutes, Vercel's cron once a day).
 */
export async function GET(req: Request) {
  if (!authorized(req)) return Response.json({ error: "Not allowed" }, { status: 401 });
  if (!process.env.PATINA_KEEPER_KEY) return Response.json({ error: "PATINA_KEEPER_KEY is not set" }, { status: 503 });
  try {
    const closed = await closeFinished();
    const settled = await settleClosed();
    return Response.json({ closed, settled }, { headers: { "cache-control": "no-store" } });
  } catch (err) {
    return Response.json({ error: String(err).slice(0, 200) }, { status: 502 });
  }
}
