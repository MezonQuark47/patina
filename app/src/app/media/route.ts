import sharp from "sharp";

import { gate } from "@/lib/gate";
import { firstMirror, ipfsPath } from "@/lib/ipfs";
import { allow, allowSite, tooMany } from "@/lib/limit";
import { mediaSigned } from "@/lib/media";
import { PLATE_WIDTHS } from "@/lib/plate-sizes";
import { safeFetch } from "@/lib/safe-fetch";

export const maxDuration = 30;

/** Originals larger than this are left to load straight from their host. */
const MAX_SOURCE_BYTES = 20 * 1024 * 1024;
/** Decoded pixels across all frames; past this the original loads instead. */
const MAX_PIXELS = 40_000_000;
/** An animation keeps at most this many frames here. */
const MAX_FRAMES = 120;
const HOUR = 3_600_000;
const run = gate(2, 10_000);

async function fetchImage(url: string, signal: AbortSignal) {
  const res = await safeFetch(url, { timeoutMs: 10_000, maxBytes: MAX_SOURCE_BYTES, accept: "image/*", signal });
  return res && /^image\//.test(res.type) ? res : null;
}

const notFound = () => new Response("Not found", { status: 404, headers: { "cache-control": "no-store" } });
// The page falls back to the original address when this route says no.
const busy = () => new Response("Busy", { status: 503, headers: { "cache-control": "no-store", "retry-after": "30" } });

/**
 * A piece's image, fetched once from where its creator put it, resized for the
 * page and served from the CDN after that, the way marketplaces run their own
 * image CDN. Visitors' browsers never contact the creator's host, and a large
 * original no longer has to download in full for a thumbnail. Animated images
 * stay animated. Only addresses the site signed are handled, and only at their
 * one address: any other query string would be a fresh CDN miss.
 */
export async function GET(req: Request) {
  const url = new URL(req.url);
  const src = url.searchParams.get("src") ?? "";
  const sig = url.searchParams.get("sig") ?? "";
  const width = Number(url.searchParams.get("w"));
  if (
    !PLATE_WIDTHS.includes(width) ||
    !src.startsWith("https://") ||
    url.search !== `?src=${encodeURIComponent(src)}&sig=${sig}&w=${width}` ||
    !mediaSigned(src, sig)
  ) {
    return notFound();
  }
  if (!(await allow(req, "media", 120))) return tooMany();
  if (!(await allowSite("media", 3_000, HOUR))) return busy();

  const image = await run(async () => {
    const source = await firstMirror(src, fetchImage);
    if (!source) return false;
    try {
      // Asking for more frames than a file has is an error, so the header says how many there are.
      const { pages = 1 } = await sharp(source.body, { limitInputPixels: MAX_PIXELS }).metadata();
      return await sharp(source.body, { pages: Math.min(pages, MAX_FRAMES), limitInputPixels: MAX_PIXELS })
        .timeout({ seconds: 15 })
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 82, effort: 4 })
        .toBuffer();
    } catch {
      return false;
    }
  });
  if (image === null) return busy();
  if (!image) return notFound();

  // IPFS and Arweave content never changes at its address; a plain web address might.
  const lasting =
    ipfsPath(src) || src.startsWith("https://arweave.net/")
      ? "public, max-age=31536000, s-maxage=31536000, immutable"
      : "public, max-age=86400, s-maxage=604800, stale-while-revalidate=604800";
  return new Response(new Uint8Array(image), { headers: { "content-type": "image/webp", "cache-control": lasting } });
}
