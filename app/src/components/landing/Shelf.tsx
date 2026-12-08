"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import type { ListingView } from "@/chain/server";
import { PieceCard } from "@/components/piece/PieceCard";
import { motion, reducedMotion } from "./motion";
import s from "./Shelf.module.css";

export function Shelf({ listings }: { listings: ListingView[] }) {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (reducedMotion()) return;
    const { gsap } = motion();
    const ctx = gsap.context(() => {
      gsap.from("[data-shelf-item]", {
        y: 80,
        opacity: 0,
        duration: 1.2,
        ease: "expo.out",
        stagger: 0.08,
        scrollTrigger: { trigger: root.current, start: "top 70%" },
      });
      gsap.to("[data-shelf-row]", {
        xPercent: -12,
        ease: "none",
        scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true },
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className={s.shelf}>
      <header className={s.head}>
        <div>
          <p className="eyebrow">v — On the shelf</p>
          <h2 className={s.title}>Live from betanet</h2>
        </div>
        <Link href="/market" className={s.all}>
          The whole market <span aria-hidden>→</span>
        </Link>
      </header>

      {listings.length ? (
        <div className={s.row} data-shelf-row>
          {listings.slice(0, 8).map((l) => (
            <div key={l.address} className={s.item} data-shelf-item>
              <PieceCard piece={l.piece} price={l.price} currency={l.currency} />
            </div>
          ))}
        </div>
      ) : (
        <div className={s.empty} data-shelf-item>
          <p>The shelf is bare right now.</p>
          <Link href="/studio">Cast the first plate →</Link>
        </div>
      )}
    </section>
  );
}
