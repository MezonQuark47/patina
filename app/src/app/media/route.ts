import sharp from "sharp";

import { allow, tooMany } from "@/lib/limit";
import { mediaSigned } from "@/lib/media";
import { PLATE_WIDTHS } from "@/lib/plate-sizes";
import { safeFetch } from "@/lib/safe-fetch";

export const maxDuration = 30;

/** Originals larger than this are left to load straight from their host. */
const MAX_SOURCE_BYTES = 20 * 1024 * 1024;

/**
 * Public IPFS gateways throttle and stall often, so an IPFS image is asked of
 * several at once and the first good answer wins. None of these redirect, which
 * the address checks in safeFetch require.
 */
const IPFS_GATEWAYS = ["https://ipfs.io", "https://ipfs.filebase.io", "https://gateway.pinata.cloud"];

function sources(src: string) {
  const path = src.match(/^https:\/\/[^/]+(\/ipfs\/[^?#]+)$/)?.[1];
  if (!path) return [src];
  return [...new Set([src, ...IPFS_GATEWAYS.map((g) => g + path)])];
}

async function fetchImage(url: string) {
  const res = await safeFetch(url, { timeoutMs: 10_000, maxBytes: MAX_SOURCE_BYTES, accept: "image/*" });
  if (!res || !/^image\//.test(res.type)) throw new Error("not an image");
  return res;
}

const notFound = () => new Response("Not found", { status: 404, headers: { "cache-control": "no-store" } });

/**
 * A piece's image, fetched once from where its creator put it, resized for the
 * page and served from the CDN after that, the way marketplaces run their own
 * image CDN. Visitors' browsers never contact the creator's host, and a large
 * original no longer has to download in full for a thumbnail. Animated images
 * stay animated.
 */
export async function GET(req: Request) {
  const params = new URL(req.url).searchParams;
  const src = params.get("src") ?? "";
  const sig = params.get("sig") ?? "";
  const width = Number(params.get("w"));
  if (!PLATE_WIDTHS.includes(width) || !src.startsWith("https://") || !mediaSigned(src, sig)) return notFound();
  if (!allow(req, "media", 300)) return tooMany();

  const source = await Promise.any(sources(src).map(fetchImage)).catch(() => null);
  if (!source) return notFound();

  let image: Buffer;
  try {
    image = await sharp(source.body, { animated: true, limitInputPixels: 50_000_000 })
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: 82, effort: 4 })
      .toBuffer();
  } catch {
    return notFound();
  }

  // IPFS content never changes at its address; a plain web address might.
  const lasting = src.includes("/ipfs/")
    ? "public, max-age=31536000, s-maxage=31536000, immutable"
    : "public, max-age=86400, s-maxage=604800, stale-while-revalidate=604800";
  return new Response(new Uint8Array(image), { headers: { "content-type": "image/webp", "cache-control": lasting } });
}
