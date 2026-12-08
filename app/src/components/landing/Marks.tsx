"use client";

import { useEffect, useRef } from "react";

import { motion, reducedMotion } from "./motion";
import s from "./Marks.module.css";

const MARKS = [
  {
    glyph: "C",
    name: "Cast",
    body: "A collection is a mint account on Thru’s own NFT program. Each piece gets an account of its own, addressed by the collection and its number.",
    trace: "nft · initialize_mint → mint_to",
  },
  {
    glyph: "O",
    name: "Offered",
    body: "Listing moves the piece out of your wallet and into a listing account the market creates for it — one per piece, reused every time it returns.",
    trace: "patina · list  /  listing = pda(nft)",
  },
  {
    glyph: "H",
    name: "Held",
    body: "Nobody holds a key to that account. Only the market program can let the piece go, and only to the seller or to someone who paid.",
    trace: "invoke-auth: listing → nft · transfer",
  },
  {
    glyph: "S",
    name: "Settled",
    body: "Payment to the seller, the fee, and the piece to its new owner happen in one transaction. If any part fails, none of it happened.",
    trace: "patina · buy  —  1 tx, 4 programs",
  },
  {
    glyph: "K",
    name: "Kept",
    body: "The listing remembers its last buyer, last price and how many times it has changed hands. That record is the patina.",
    trace: "listing.last_price · sale_count",
  },
];

export function Marks() {
  const root = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (reducedMotion()) return;
    const { gsap } = motion();

    const ctx = gsap.context(() => {
      const distance = () => track.current!.scrollWidth - window.innerWidth + 64;
      const slide = gsap.to(track.current, {
        x: () => -distance(),
        ease: "none",
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: () => `+=${distance()}`,
          pin: true,
          scrub: 0.6,
          invalidateOnRefresh: true,
        },
      });

      gsap.fromTo(
        "[data-rule]",
        { scaleX: 0 },
        { scaleX: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: () => `+=${distance()}`, scrub: true } },
      );

      gsap.utils.toArray<HTMLElement>("[data-stamp]").forEach((stamp) => {
        gsap.fromTo(
          stamp,
          { scale: 1.6, opacity: 0, rotate: -12 },
          {
            scale: 1,
            opacity: 1,
            rotate: 0,
            ease: "back.out(2.2)",
            duration: 0.5,
            scrollTrigger: { trigger: stamp, containerAnimation: slide, start: "left 72%", toggleActions: "play none none reverse" },
          },
        );
      });
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className={s.marks}>
      <div ref={track} className={s.track}>
        <div className={s.head}>
          <p className="eyebrow">ii — Provenance</p>
          <h2 className={s.title}>
            Every owner
            <br />
            leaves a <em>mark.</em>
          </h2>
          <p className={s.aside}>Five things happen to a piece on Patina. Each one is a line in its history.</p>
        </div>
        <span className={s.rule} data-rule aria-hidden />
        {MARKS.map((m, i) => (
          <article key={m.name} className={s.mark}>
            <div className={s.stamp} data-stamp>
              <svg viewBox="0 0 100 100" aria-hidden>
                <circle cx="50" cy="50" r="46" />
                <circle cx="50" cy="50" r="38" />
                <text x="50" y="50" dominantBaseline="central" textAnchor="middle">
                  {m.glyph}
                </text>
              </svg>
            </div>
            <span className={s.num}>{String(i + 1).padStart(2, "0")}</span>
            <h3 className={s.name}>{m.name}</h3>
            <p className={s.body}>{m.body}</p>
            <code className={s.trace}>{m.trace}</code>
          </article>
        ))}
      </div>
    </section>
  );
}
