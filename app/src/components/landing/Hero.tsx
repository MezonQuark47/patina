"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";

import { createPlateRenderer } from "@/components/plate/renderer";
import { motion, reducedMotion } from "./motion";
import s from "./Hero.module.css";

export function Hero({ height }: { height: string | null }) {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const readout = useRef<HTMLSpanElement>(null);
  const ox = useRef(0.2);

  useEffect(() => {
    const el = canvas.current!;
    const renderer = createPlateRenderer(el);
    if (!renderer) {
      root.current?.setAttribute("data-flat", "true");
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const fit = () => renderer.resize(Math.round(el.clientWidth * dpr), Math.round(el.clientHeight * dpr));
    fit();
    window.addEventListener("resize", fit);

    const mouse = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, polish: 0, lastMove: 0 };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      mouse.tx = (e.clientX - r.left) / r.width;
      mouse.ty = 1 - (e.clientY - r.top) / r.height;
      mouse.lastMove = performance.now();
    };
    window.addEventListener("pointermove", onMove);

    let visible = true;
    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
    io.observe(el);

    let raf = 0;
    let t = 0;
    let prev = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - prev) / 1000);
      prev = now;
      if (!visible) return;
      t += dt;
      mouse.x += (mouse.tx - mouse.x) * 0.08;
      mouse.y += (mouse.ty - mouse.y) * 0.08;
      const target = now - mouse.lastMove < 140 ? 1 : 0;
      mouse.polish += (target - mouse.polish) * (target ? 0.08 : 0.018);
      renderer.draw({
        time: t,
        oxidation: ox.current,
        mouse: [mouse.x, mouse.y],
        polish: mouse.polish,
        seed: [0.31, 0.72, 0.18],
        warm: 0.4,
      });
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      window.removeEventListener("resize", fit);
      window.removeEventListener("pointermove", onMove);
      renderer.dispose();
    };
  }, []);

  useEffect(() => {
    const { gsap, SplitText } = motion();
    const calm = reducedMotion();

    const ctx = gsap.context(() => {
      const split = SplitText.create(title.current!, { type: "chars", mask: "chars" });

      const intro = gsap.timeline({ defaults: { ease: "expo.out" } });
      intro
        .from(canvas.current, { opacity: 0, scale: 1.06, duration: 2.2, ease: "power2.out" })
        .from(split.chars, { yPercent: 105, duration: 1.6, stagger: 0.07 }, 0.25)
        .from("[data-intro]", { y: 24, opacity: 0, duration: 1.1, stagger: 0.08 }, 0.9);

      if (calm) return;

      const show = { value: 0.2 };
      gsap
        .timeline({
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: "+=170%",
            pin: stage.current,
            scrub: 0.8,
            onUpdate: () => {
              if (readout.current) readout.current.textContent = `${Math.round(show.value * 100).toString().padStart(2, "0")}%`;
            },
          },
        })
        .to(show, { value: 0.94, ease: "none", duration: 1, onUpdate: () => void (ox.current = show.value) }, 0)
        // y, not yPercent: the intro owns yPercent and is still running when this is recorded.
        .to(split.chars, { y: (i) => -window.innerHeight * (0.015 + i * 0.012), ease: "none", duration: 1 }, 0)
        .to(title.current, { scale: 0.86, yPercent: -18, ease: "none", duration: 1 }, 0)
        .to("[data-lede]", { opacity: 0, y: -40, ease: "power1.in", duration: 0.35 }, 0)
        .fromTo("[data-later]", { opacity: 0, y: 40 }, { opacity: 1, y: 0, ease: "power2.out", duration: 0.35 }, 0.5)
        .to("[data-hint]", { opacity: 0, duration: 0.15 }, 0);
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={root} className={s.hero}>
      <div ref={stage} className={s.stage}>
        <canvas ref={canvas} className={s.plate} aria-hidden />
        <div className={s.registration} aria-hidden>
          <i />
          <i />
          <i />
          <i />
        </div>

        <p className={s.eyebrow} data-intro>
          <span>No. 001</span>
          <span>An NFT market on Thru</span>
        </p>

        <h1 ref={title} className={s.title}>
          Patina
        </h1>

        <div className={s.lede} data-lede>
          <p className={s.line} data-intro>
            Things worth keeping <em>keep their marks.</em>
          </p>
          <p className={s.copy} data-intro>
            List, collect and mint pieces priced in THRU or THRUSD. Every sale settles in a single transaction,
            and every owner is written into the piece for good.
          </p>
          <div className={s.actions} data-intro>
            <Link href="/market" className={s.primary}>
              Enter the market
            </Link>
            <Link href="/studio" className={s.secondary}>
              Cast a plate
            </Link>
          </div>
        </div>

        <p className={s.later} data-later>
          Copper turns green the longer it is kept.
          <br />
          <em>Here, so does a piece&rsquo;s price history.</em>
        </p>

        <footer className={s.meta}>
          <span>
            <b>Network</b> Thru betanet{height ? ` · slot ${Number(height).toLocaleString("en-US")}` : ""}
          </span>
          <span>
            <b>Oxidation</b> <span ref={readout}>20%</span>
          </span>
          <span className={s.hint} data-hint>
            Move to polish · scroll to age
          </span>
        </footer>
      </div>
    </section>
  );
}
