"use client";

import Lenis from "lenis";
import { useEffect, useRef } from "react";

import { motion, reducedMotion } from "@/components/landing/motion";

/** Smooth scroll wired into GSAP's ticker, so ScrollTrigger and Lenis agree on every frame. */
export function useLenis(options: { lerp?: number; wheelMultiplier?: number } = {}) {
  const ref = useRef<Lenis | null>(null);
  const { lerp = 0.075, wheelMultiplier = 0.85 } = options;

  useEffect(() => {
    const { gsap, ScrollTrigger } = motion();
    if (reducedMotion()) return;

    const lenis = new Lenis({ lerp, wheelMultiplier });
    ref.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      ref.current = null;
    };
  }, [lerp, wheelMultiplier]);

  return ref;
}
