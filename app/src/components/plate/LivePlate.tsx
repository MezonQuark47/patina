"use client";

import { useEffect, useRef } from "react";

import { createPlateRenderer, seedFrom } from "./renderer";

/** Same frame the static renderer produces for this seed, but alive: rub it with the cursor. */
export function LivePlate({ seed, className }: { seed: string; className?: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const params = useRef(seedFrom(seed));

  useEffect(() => {
    params.current = seedFrom(seed);
  }, [seed]);

  useEffect(() => {
    const el = canvas.current!;
    const renderer = createPlateRenderer(el);
    if (!renderer) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const fit = () => renderer.resize(Math.round(el.clientWidth * dpr), Math.round(el.clientHeight * dpr));
    const ro = new ResizeObserver(fit);
    ro.observe(el);

    const m = { x: -1, y: -1, tx: -1, ty: -1, polish: 0, inside: false };
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      m.tx = (e.clientX - r.left) / r.width;
      m.ty = 1 - (e.clientY - r.top) / r.height;
      if (m.x < 0) {
        m.x = m.tx;
        m.y = m.ty;
      }
      m.inside = true;
    };
    const leave = () => (m.inside = false);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);

    let raf = 0;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const p = params.current;
      m.x += (m.tx - m.x) * 0.12;
      m.y += (m.ty - m.y) * 0.12;
      m.polish += ((m.inside ? 1 : 0) - m.polish) * 0.05;
      renderer.draw({ time: p.seed[2] * 40, oxidation: p.oxidation, mouse: [m.x, m.y], polish: m.polish, seed: p.seed, warm: p.warm });
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      renderer.dispose();
    };
  }, []);

  return <canvas ref={canvas} className={className} />;
}
