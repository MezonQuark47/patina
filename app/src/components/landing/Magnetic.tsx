"use client";

import Link from "next/link";
import { useEffect, useRef, type ReactNode } from "react";

import { motion } from "@/components/landing/motion";

/** A link that leans toward the pointer while it is near, then settles back on a spring. */
export function Magnetic({
  href,
  className,
  children,
  pull = 0.32,
  cursor,
}: {
  href: string;
  className?: string;
  children: ReactNode;
  pull?: number;
  cursor?: string;
}) {
  const el = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const node = el.current!;
    const { gsap } = motion();
    const toX = gsap.quickTo(node, "x", { duration: 0.6, ease: "power3.out" });
    const toY = gsap.quickTo(node, "y", { duration: 0.6, ease: "power3.out" });

    const move = (e: PointerEvent) => {
      const r = node.getBoundingClientRect();
      toX((e.clientX - (r.left + r.width / 2)) * pull);
      toY((e.clientY - (r.top + r.height / 2)) * pull);
    };
    const leave = () => {
      gsap.to(node, { x: 0, y: 0, duration: 1.1, ease: "elastic.out(1, 0.4)", overwrite: true });
    };
    node.addEventListener("pointermove", move);
    node.addEventListener("pointerleave", leave);
    return () => {
      node.removeEventListener("pointermove", move);
      node.removeEventListener("pointerleave", leave);
    };
  }, [pull]);

  return (
    <Link ref={el} href={href} className={className} data-cursor={cursor}>
      {children}
    </Link>
  );
}
