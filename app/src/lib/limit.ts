import "server-only";

/**
 * Rate limits for the routes that spend our RPC key, Pinata quota or CPU.
 *
 * With a Redis REST store configured (Upstash, directly or through Vercel's
 * integration) every server instance counts against the same numbers. Without
 * one, or when the store does not answer in time, each instance keeps its own
 * count in memory, which on a host that runs several instances lets a caller
 * through several times over.
 */
const hits = new Map<string, number[]>();
const MAX_KEYS = 5_000;
const STORE_TIMEOUT_MS = 800;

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

function store() {
  const url = process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
  return url?.startsWith("https://") && token ? { url: url.replace(/\/+$/, ""), token } : null;
}

/**
 * One fixed window per key in the shared store: the count after this hit, or
 * null when there is no store or it did not answer.
 */
async function sharedCount(key: string, windowMs: number): Promise<number | null> {
  const s = store();
  if (!s) return null;
  try {
    const res = await fetch(`${s.url}/pipeline`, {
      method: "POST",
      headers: { authorization: `Bearer ${s.token}`, "content-type": "application/json" },
      body: JSON.stringify([
        ["INCR", key],
        ["PEXPIRE", key, String(windowMs * 2)],
      ]),
      cache: "no-store",
      signal: AbortSignal.timeout(STORE_TIMEOUT_MS),
    });
    if (!res.ok) return null;
    const n = (await res.json())?.[0]?.result;
    return typeof n === "number" ? n : null;
  } catch {
    return null;
  }
}

function allowHere(key: string, max: number, windowMs: number) {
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

async function take(key: string, max: number, windowMs: number) {
  const n = await sharedCount(`patina:limit:${key}:${Math.floor(Date.now() / windowMs)}`, windowMs);
  return n === null ? allowHere(key, max, windowMs) : n <= max;
}

/** At most `max` requests per caller in each window. */
export function allow(req: Request, bucket: string, max: number, windowMs = 60_000) {
  return take(`${bucket}:${clientIp(req)}`, max, windowMs);
}

/** At most `max` in each window from everyone together: a ceiling on what a route may cost. */
export function allowSite(bucket: string, max: number, windowMs = 60_000) {
  return take(`${bucket}:site`, max, windowMs);
}

export const tooMany = () =>
  Response.json({ error: "Too many requests. Give it a minute." }, { status: 429, headers: { "retry-after": "60" } });

export { isAddress } from "./address";
