"use client";

import { useState } from "react";

import type { PieceMeta } from "@/chain/metadata";
import { PlateImage } from "@/components/plate/PlateImage";
import { plateWidth } from "@/lib/plate-sizes";
import s from "./Artwork.module.css";

/**
 * A piece's image comes through the site's media route, resized and cached
 * like a marketplace CDN would. If that fails it is tried straight from where
 * the creator put it, and a piece with no working image shows its plate.
 */
export function Artwork({ meta, address, size = 640, alt }: { meta: PieceMeta; address: string; size?: number; alt: string }) {
  const [failed, setFailed] = useState<string[]>([]);
  const sources = [meta.media ? `${meta.media}&w=${plateWidth(size)}` : null, meta.image].filter((v): v is string => Boolean(v));
  const src = sources.find((v) => !failed.includes(v));

  if (src) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        className={s.art}
        src={src}
        alt={alt}
        decoding="async"
        loading={size > 600 ? "eager" : "lazy"}
        onError={() => setFailed((f) => [...f, src])}
      />
    );
  }
  return <PlateImage className={s.art} seed={meta.plate ?? address} src={meta.plateSrc} size={size} alt={alt} />;
}
