import "server-only";

/**
 * Sliding-window limiter for the routes that spend our RPC key. In-memory is
 * enough for a single instance; anything bigger belongs in the edge config.
 */
const hits = new Map<string, number[]>();
const MAX_KEYS = 5_000;

/**
 * Forwarding headers are only as honest as whatever sits in front of us. On
 * Vercel the edge overwrites them, so they name the real client. Anywhere else
 * the caller writes them, and trusting them would let anyone pick a fresh
 * "address" per request; there every request shares one bucket unless the
 * operator says a proxy is rewriting them (PATINA_TRUST_PROXY=1).
 */
const trustProxy = process.env.VERCEL === "1" || process.env.PATINA_TRUST_PROXY === "1";

function clientIp(req: Request) {
  if (!trustProxy) return "direct";
  const first = (h: string | null) => h?.split(",")[0]?.trim() || null;
  return first(req.headers.get("x-vercel-forwarded-for")) ?? first(req.headers.get("x-real-ip")) ?? first(req.headers.get("x-forwarded-for")) ?? "unknown";
}

export function allow(req: Request, bucket: string, max: number, windowMs = 60_000) {
  const key = `${bucket}:${clientIp(req)}`;
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  // Re-inserting keeps the map in least-recently-seen order, so the oldest
  // callers are the ones dropped when it fills, not everyone's counters at once.
  hits.delete(key);
  hits.set(key, recent);
  if (hits.size > MAX_KEYS) {
    for (const stale of hits.keys()) {
      hits.delete(stale);
      if (hits.size <= MAX_KEYS * 0.9) break;
    }
  }
  return true;
}

export const tooMany = () =>
  Response.json({ error: "Too many requests. Give it a minute." }, { status: 429, headers: { "retry-after": "60" } });

export const isAddress = (value: string) => /^ta[A-Za-z0-9_-]{44}$/.test(value);
