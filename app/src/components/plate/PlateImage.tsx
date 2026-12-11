"use client";

import { useEffect, useState } from "react";

import { plateWidth } from "@/lib/plate-sizes";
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

/**
 * Each plate is a WebGL draw plus a JPEG encode. A grid mounts dozens at once,
 * so they wait in line and each frame only spends a slice of its time on them.
 */
const queue: Array<() => void> = [];
let pending = false;
const FRAME_BUDGET_MS = 10;

function drain() {
  pending = false;
  const start = performance.now();
  while (queue.length && performance.now() - start < FRAME_BUDGET_MS) queue.shift()!();
  if (queue.length) schedule();
}

function schedule() {
  if (pending) return;
  pending = true;
  requestAnimationFrame(drain);
}

function enqueue(job: () => void) {
  queue.push(job);
  schedule();
  return () => {
    const i = queue.indexOf(job);
    if (i >= 0) queue.splice(i, 1);
  };
}

/**
 * A piece's plate comes from the server as a JPEG (made once, then cached by
 * the CDN and the browser), so it shows with the page. `src` is the signed
 * address the server gave the piece; without one (a preview in Create, say),
 * or if that image cannot load, the plate is drawn here on the GPU.
 */
export function PlateImage({
  seed,
  src,
  alt,
  size = 640,
  className,
}: {
  seed: string;
  src?: string | null;
  alt: string;
  size?: number;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (src && !failed) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={`${src}&w=${plateWidth(size)}`}
        alt={alt}
        className={className}
        draggable={false}
        decoding="async"
        loading={size > 600 ? "eager" : "lazy"}
        onError={() => setFailed(true)}
      />
    );
  }
  return <DrawnPlate seed={seed} alt={alt} size={size} className={className} />;
}

function DrawnPlate({ seed, alt, size, className }: { seed: string; alt: string; size: number; className?: string }) {
  // Always start empty: the server has no canvas, so reading the cache here would
  // hydrate a different tree than the server sent. The queue serves cached plates at once.
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => enqueue(() => setSrc(render(seed, size))), [seed, size]);

  return src ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} className={className} draggable={false} />
  ) : (
    <span className={className} role="img" aria-label={alt} style={{ display: "block" }} />
  );
}
