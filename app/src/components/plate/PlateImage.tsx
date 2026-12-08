"use client";

import { useEffect, useState } from "react";

import { createPlateRenderer, seedFrom, type PlateRenderer } from "./renderer";

let shared: { canvas: HTMLCanvasElement; renderer: PlateRenderer } | null = null;
const cache = new Map<string, string>();

function render(seed: string, size: number) {
  const key = `${seed}:${size}`;
  const hit = cache.get(key);
  if (hit) return hit;

  if (!shared) {
    const canvas = document.createElement("canvas");
    const renderer = createPlateRenderer(canvas, true);
    if (!renderer) return null;
    shared = { canvas, renderer };
  }
  const s = seedFrom(seed);
  shared.renderer.resize(size, Math.round(size * 1.25));
  shared.renderer.draw({ time: s.seed[2] * 40, oxidation: s.oxidation, mouse: [-1, -1], polish: 0, seed: s.seed, warm: s.warm });
  const url = shared.canvas.toDataURL("image/jpeg", 0.86);
  cache.set(key, url);
  return url;
}

export function PlateImage({ seed, alt, size = 640, className }: { seed: string; alt: string; size?: number; className?: string }) {
  const [src, setSrc] = useState<string | null>(() => cache.get(`${seed}:${size}`) ?? null);

  useEffect(() => {
    if (src) return;
    const id = requestAnimationFrame(() => setSrc(render(seed, size)));
    return () => cancelAnimationFrame(id);
  }, [seed, size, src]);

  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} className={className} draggable={false} />
  ) : (
    <span className={className} role="img" aria-label={alt} style={{ display: "block" }} />
  );
}
