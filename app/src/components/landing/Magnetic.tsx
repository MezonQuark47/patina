"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";

import { motion } from "@/components/landing/motion";

/**
 * A link that leans a few pixels toward the pointer while it is over it. The
 * lean is measured from where the link sits at rest, not where it has moved
 * to, and kept small, so the button never slides out from under the cursor
 * that is about to click it.
 */
export function Magnetic({
  href,
  className,
  children,
  pull = 0.18,
  reach = 6,
  cursor,
}: {
  href: string;
  className?: string;
  children: ReactNode;
  pull?: number;
  /** The most it moves, in pixels, either way. */
  reach?: number;
  cursor?: string;
}) {
  const el = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const node = el.current!;
    // Touch screens have no hover to lean toward, and some people ask for less motion.
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const { gsap } = motion();
    const toX = gsap.quickTo(node, "x", { duration: 0.5, ease: "power3.out" });
    const toY = gsap.quickTo(node, "y", { duration: 0.5, ease: "power3.out" });
    const clamp = gsap.utils.clamp(-reach, reach);

    const move = (e: PointerEvent) => {
      const r = node.getBoundingClientRect();
      const x = Number(gsap.getProperty(node, "x")) || 0;
      const y = Number(gsap.getProperty(node, "y")) || 0;
      toX(clamp((e.clientX - (r.left - x + r.width / 2)) * pull));
      toY(clamp((e.clientY - (r.top - y + r.height / 2)) * pull));
    };
    const leave = () => {
      toX(0);
      toY(0);
    };
    node.addEventListener("pointermove", move);
    node.addEventListener("pointerleave", leave);
    return () => {
      node.removeEventListener("pointermove", move);
      node.removeEventListener("pointerleave", leave);
      gsap.set(node, { x: 0, y: 0 });
    };
  }, [pull, reach]);

  return (
    <Link ref={el} href={href} className={className} data-cursor={cursor}>
      {children}
    </Link>
  );
}
