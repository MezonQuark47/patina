import "server-only";

const hits = new Map<string, number[]>();

/**
 * Sliding-window limiter for the routes that spend our RPC key. In-memory is
 * enough for a single instance; anything bigger belongs in the edge config.
 */
export function allow(req: Request, bucket: string, max: number, windowMs = 60_000) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "local";
  const key = `${bucket}:${ip}`;
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
  if (recent.length >= max) {
    hits.set(key, recent);
    return false;
  }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5_000) hits.clear();
  return true;
}

export const tooMany = () =>
  Response.json({ error: "Too many requests. Give it a minute." }, { status: 429, headers: { "retry-after": "60" } });

export const isAddress = (value: string) => /^ta[A-Za-z0-9_-]{44}$/.test(value);
