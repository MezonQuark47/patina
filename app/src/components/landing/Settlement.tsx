"use client";

import { useEffect, useRef } from "react";

import { motion, reducedMotion } from "./motion";
import s from "./Settlement.module.css";

const STEPS = [
  {
    title: "The piece goes on the shelf",
    body: "When you list, the market creates an account for that piece and the NFT program hands ownership to it. You can withdraw it at any time; nobody else can move it.",
  },
  {
    title: "The buyer pays the asking price",
    body: "THRU moves straight from the buyer’s wallet, THRUSD from their token account. The seller receives the price less 2.5%, and the fee goes to the market treasury.",
  },
  {
    title: "The piece leaves with its buyer",
    body: "In the same transaction the listing account releases the piece to the buyer and records the sale. There is no step in between where either side can be left holding nothing.",
  },
];

export function Settlement() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const { gsap } = motion();
    const calm = reducedMotion();

    const ctx = gsap.context(() => {
      const steps = gsap.utils.toArray<HTMLElement>("[data-step]");
      const setStep = (i: number) => steps.forEach((el, j) => el.toggleAttribute("data-on", i === j));
      setStep(0);

      if (calm) {
        gsap.set("[data-draw]", { drawSVG: "100%" });
        return;
      }

      gsap.set("[data-draw]", { drawSVG: "0%" });
      gsap.set("[data-token]", { opacity: 0 });

      const tl = gsap.timeline({
        defaults: { ease: "power1.inOut" },
        scrollTrigger: {
          trigger: root.current,
          start: "top top",
          end: "+=240%",
          pin: true,
          scrub: 0.7,
          onUpdate: (self) => setStep(Math.min(2, Math.floor(self.progress * 3))),
        },
      });

      tl.to("#p-list", { drawSVG: "100%", duration: 1 })
        .set("#t-piece", { opacity: 1 }, 0)
        .to("#t-piece", { motionPath: { path: "#p-list", align: "#p-list", alignOrigin: [0.5, 0.5] }, duration: 1 }, 0)
        .to("#n-listing", { attr: { "data-lit": 1 }, duration: 0.01 }, 0.95)
        .to({}, { duration: 0.3 })
        .to("#p-pay", { drawSVG: "100%", duration: 1 }, ">")
        .to("#p-fee", { drawSVG: "100%", duration: 0.6 }, "<0.45")
        .set(["#t-coin", "#t-fee"], { opacity: 1 }, "<-0.45")
        .to("#t-coin", { motionPath: { path: "#p-pay", align: "#p-pay", alignOrigin: [0.5, 0.5] }, duration: 1 }, "<")
        .to("#t-fee", { motionPath: { path: "#p-fee", align: "#p-fee", alignOrigin: [0.5, 0.5] }, duration: 0.6 }, "<0.45")
        .fromTo("[data-ledger]", { opacity: 0, y: 8 }, { opacity: 1, y: 0, stagger: 0.12, duration: 0.3 }, "<")
        .to({}, { duration: 0.3 })
        .to("#p-deliver", { drawSVG: "100%", duration: 1 }, ">")
        .to("#t-piece", { motionPath: { path: "#p-deliver", align: "#p-deliver", alignOrigin: [0.5, 0.5] }, duration: 1 }, "<")
        .fromTo("[data-seal]", { scale: 1.8, opacity: 0, rotate: -18 }, { scale: 1, opacity: 1, rotate: -8, duration: 0.35, ease: "back.out(2)" }, ">-0.1");
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className={s.settle}>
      <div className={s.copy}>
        <p className="eyebrow">iii — Settlement</p>
        <h2 className={s.title}>
          One transaction.
          <br />
          <em>No middle.</em>
        </h2>
        <ol className={s.steps}>
          {STEPS.map((step, i) => (
            <li key={step.title} className={s.step} data-step>
              <span className={s.stepNum}>{i + 1}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>

      <div className={s.figure}>
        <svg viewBox="0 0 800 520" className={s.svg} aria-label="Diagram of a Patina sale">
          <path id="p-list" data-draw className={s.path} d="M150 236 C 220 130, 300 118, 366 150" />
          <path id="p-deliver" data-draw className={s.path} d="M434 150 C 500 118, 580 130, 650 236" />
          <path id="p-pay" data-draw className={`${s.path} ${s.money}`} d="M650 292 C 560 400, 240 400, 150 292" />
          <path id="p-fee" data-draw className={`${s.path} ${s.money}`} d="M520 360 C 480 400, 450 420, 420 432" />

          <g className={s.node}>
            <circle cx="110" cy="262" r="38" />
            <text x="110" y="262">S</text>
            <text className={s.label} x="110" y="328">
              Seller
            </text>
          </g>
          <g id="n-listing" className={`${s.node} ${s.listing}`}>
            <rect x="358" y="118" width="84" height="64" />
            <path d="M370 150 h60" />
            <text className={s.label} x="400" y="212">
              Listing account
            </text>
          </g>
          <g className={s.node}>
            <circle cx="690" cy="262" r="38" />
            <text x="690" y="262">B</text>
            <text className={s.label} x="690" y="328">
              Buyer
            </text>
          </g>
          <g className={`${s.node} ${s.small}`}>
            <circle cx="400" cy="446" r="20" />
            <text className={s.label} x="400" y="492">
              Treasury · 2.5%
            </text>
          </g>

          <rect id="t-piece" data-token className={s.piece} x="-13" y="-16" width="26" height="32" />
          <circle id="t-coin" data-token className={s.coin} r="9" />
          <circle id="t-fee" data-token className={s.coin} r="5" />
        </svg>

        <dl className={s.ledger}>
          <div data-ledger>
            <dt>Buyer</dt>
            <dd>− 100.00</dd>
          </div>
          <div data-ledger>
            <dt>Seller</dt>
            <dd>+ 97.50</dd>
          </div>
          <div data-ledger>
            <dt>Treasury</dt>
            <dd>+ 2.50</dd>
          </div>
        </dl>

        <div className={s.seal} data-seal aria-hidden>
          <span>settled</span>
          <b>1 tx</b>
        </div>
      </div>
    </section>
  );
}
