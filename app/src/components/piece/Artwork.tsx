"use client";

import { useState } from "react";

import type { PieceMeta } from "@/chain/metadata";
import { PlateImage } from "@/components/plate/PlateImage";
import s from "./Artwork.module.css";

export function Artwork({ meta, address, size = 640, alt }: { meta: PieceMeta; address: string; size?: number; alt: string }) {
  const [broken, setBroken] = useState(false);

  if (meta.image && !broken) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img className={s.art} src={meta.image} alt={alt} loading="lazy" onError={() => setBroken(true)} />
    );
  }
  return <PlateImage className={s.art} seed={meta.plate ?? address} size={size} alt={alt} />;
}
