import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

import { PLATE_SEED } from "./plate-sizes";

/**
 * The media route only handles image addresses the site itself handed out,
 * signed with a server secret, so it cannot be used to fetch or resize any
 * image on the internet for someone else.
 */
function secret() {
  const base = process.env.MEDIA_SECRET || process.env.CRON_SECRET || process.env.THRU_API_KEY;
  return base ? createHmac("sha256", base).update("patina.media").digest() : null;
}

const sign = (key: Buffer, src: string) => createHmac("sha256", key).update(src).digest("base64url").slice(0, 22);

/** The media route's address for an image, without the width; null when nothing can sign it. */
export function mediaPath(src: string | null): string | null {
  const key = secret();
  if (!src || !key || !src.startsWith("https://")) return null;
  return `/media?src=${encodeURIComponent(src)}&sig=${sign(key, src)}`;
}

export function mediaSigned(src: string, sig: string) {
  const key = secret();
  if (!key) return false;
  const expected = Buffer.from(sign(key, src));
  const given = Buffer.from(sig);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/**
 * The plate route's address for a seed, without the width. Plates are drawn on
 * our CPU, so only seeds the site handed out are drawn there; anything else is
 * left to the visitor's GPU.
 */
export function platePath(seed: string | null): string | null {
  const key = secret();
  if (!seed || !key || !PLATE_SEED.test(seed)) return null;
  return `/plate/${seed}?sig=${sign(key, `plate:${seed}`)}`;
}

export function plateSigned(seed: string, sig: string) {
  const key = secret();
  if (!key) return false;
  const expected = Buffer.from(sign(key, `plate:${seed}`));
  const given = Buffer.from(sig);
  return given.length === expected.length && timingSafeEqual(given, expected);
}
