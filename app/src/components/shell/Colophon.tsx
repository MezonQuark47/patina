"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import { explorer, PROGRAM } from "@/chain/network";
import { motion, reducedMotion } from "@/components/landing/motion";
import { short } from "@/lib/format";
import s from "./Colophon.module.css";

export function Colophon({ large = false }: { large?: boolean }) {
  const word = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (!large || reducedMotion()) return;
    const { gsap } = motion();
    const tween = gsap.fromTo(
      word.current,
      { "--age": "0%" },
      { "--age": "100%", ease: "none", scrollTrigger: { trigger: word.current, start: "top bottom", end: "bottom bottom", scrub: true } },
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [large]);

  return (
    <footer className={s.foot} data-large={large}>
      <div className={s.cols}>
        <div>
          <p className={s.k}>Colophon</p>
          <p>
            Patina runs on Thru betanet. The market program is written in C, compiled for Thru&rsquo;s RISC-V VM, and
            holds nothing but the pieces listed on it.
          </p>
        </div>
        <div>
          <p className={s.k}>Program</p>
          <a href={explorer.address(PROGRAM.market)} target="_blank" rel="noreferrer" className={s.mono}>
            {short(PROGRAM.market, 8, 6)} →
          </a>
          <p className={s.mono}>fee 2.5% · THRU / THRUSD</p>
        </div>
        <nav className={s.links}>
          <p className={s.k}>Rooms</p>
          <Link href="/market">Market</Link>
          <Link href="/studio">Studio</Link>
          <Link href="/vault">Vault</Link>
        </nav>
      </div>
      {large && (
        <p ref={word} className={s.word} aria-hidden>
          Patina
        </p>
      )}
      <div className={s.base}>
        <span>Test network. Nothing here has real-world value.</span>
        <span>© {new Date().getFullYear()} Patina</span>
      </div>
    </footer>
  );
}
