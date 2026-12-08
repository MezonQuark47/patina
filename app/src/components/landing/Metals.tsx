"use client";

import { useEffect, useRef } from "react";

import { motion, reducedMotion } from "./motion";
import s from "./Metals.module.css";

const METALS = [
  {
    symbol: "THRU",
    kind: "Native",
    line: "The network’s own metal.",
    facts: [
      ["Decimals", "9"],
      ["Moves through", "EOA or wallet program"],
      ["Also pays", "every fee on Thru"],
    ],
  },
  {
    symbol: "THRUSD",
    kind: "Token",
    line: "Thru’s dollar, for prices that hold still.",
    facts: [
      ["Decimals", "6"],
      ["Moves through", "token program"],
      ["Top up with", "Add funds in the wallet"],
    ],
  },
];

export function Metals() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    if (reducedMotion()) return;
    const { gsap } = motion();
    const ctx = gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-ingot]").forEach((el, i) => {
        gsap.fromTo(
          el,
          { "--fill": "0%" },
          {
            "--fill": "100%",
            ease: "none",
            scrollTrigger: { trigger: el, start: "top 85%", end: "bottom 35%", scrub: true },
          },
        );
        gsap.fromTo(
          el.closest("article"),
          { y: i ? 140 : 40 },
          { y: i ? -40 : -100, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } },
        );
      });
    }, root);
    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className={s.metals}>
      <div className={s.head}>
        <p className="eyebrow">iv — Two metals</p>
        <p className={s.lead}>
          Every listing names its currency. Buyers sign for that exact amount: if the price or the metal changes
          before the transaction lands, it fails instead of charging something else.
        </p>
      </div>

      <div className={s.pair}>
        {METALS.map((m) => (
          <article key={m.symbol} className={s.metal}>
            <span className={s.kind}>{m.kind}</span>
            <h3 className={s.symbol} data-ingot data-text={m.symbol}>
              {m.symbol}
            </h3>
            <p className={s.line}>{m.line}</p>
            <dl className={s.facts}>
              {m.facts.map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v}</dd>
                </div>
              ))}
            </dl>
          </article>
        ))}
      </div>
    </section>
  );
}
