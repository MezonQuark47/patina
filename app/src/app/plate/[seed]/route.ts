import sharp from "sharp";

import { allow, tooMany } from "@/lib/limit";
import { PLATE_WIDTHS, PLATE_SEED } from "@/lib/plate-sizes";
import { plateRgb } from "@/lib/plate-pixels";

// A plate takes one to two seconds of CPU the first time; after that the CDN answers.
export const maxDuration = 30;

/**
 * A plate as a JPEG. It depends only on its seed and width, so it is made once
 * and kept by the CDN and browsers for good; pages no longer wait for each
 * visitor's GPU to draw it.
 */
export async function GET(req: Request, ctx: RouteContext<"/plate/[seed]">) {
  const { seed } = await ctx.params;
  const width = Number(new URL(req.url).searchParams.get("w"));
  // Only the sizes the site asks for, so every image has one address and one cached copy.
  if (!PLATE_SEED.test(seed) || !PLATE_WIDTHS.includes(width)) return new Response("Not found", { status: 404 });
  if (!allow(req, "plate", 300)) return tooMany();

  const height = Math.round(width * 1.25);
  const jpeg = await sharp(Buffer.from(plateRgb(seed, width, height)), { raw: { width, height, channels: 3 } })
    .jpeg({ quality: 84, mozjpeg: true })
    .toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: {
      "content-type": "image/jpeg",
      "cache-control": "public, max-age=31536000, s-maxage=31536000, immutable",
    },
  });
}
