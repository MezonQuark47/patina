"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import { fromRaw } from "@/chain/amount";
import type { Currency } from "@/chain/network";
import type { Mark } from "@/chain/server";
import { Ago } from "@/components/shell/Ago";
import s from "./PriceHistory.module.css";

type Point = { at: number; price: bigint; sale: boolean; kind: Mark["kind"] };

const H = 200;

/** Two significant figures keeps tick labels short in both metals. */
function nice(v: number) {
  if (v <= 0) return 0;
  const mag = 10 ** (Math.floor(Math.log10(v)) - 1);
  return Math.round(v / mag) * mag;
}
const PAD = { top: 18, right: 18, bottom: 26, left: 64 };

function pointsFor(marks: Mark[], currency: Currency): Point[] {
  return marks
    .filter((m) => m.currency === currency && m.price && m.at !== null && ["listed", "repriced", "sold"].includes(m.kind))
    .map((m) => ({ at: m.at!, price: BigInt(m.price!), sale: m.kind === "sold", kind: m.kind }))
    .sort((a, b) => a.at - b.at);
}

export function PriceHistory({ marks }: { marks: Mark[] }) {
  const currencies = useMemo(
    () => (["THRUSD", "THRU"] as const).filter((c) => marks.some((m) => m.currency === c && m.price)),
    [marks],
  );
  const latest = [...marks].reverse().find((m) => m.currency && m.price)?.currency ?? currencies[0];
  const [currency, setCurrency] = useState<Currency | undefined>(latest);
  const points = useMemo(() => (currency ? pointsFor(marks, currency) : []), [marks, currency]);

  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(560);
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.max(280, Math.round(entry.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  if (!currency || !points.length) {
    return <p className={s.none}>No price has been set for this piece yet.</p>;
  }

  if (points.length === 1) {
    const p = points[0];
    return (
      <p className={s.none}>
        {p.sale ? "Sold once" : "Listed once"} at{" "}
        <b>
          {fromRaw(p.price, currency)} {currency}
        </b>
        , <Ago at={p.at} />.
      </p>
    );
  }

  const values = points.map((p) => Number(p.price));
  const lo = Math.min(...values);
  const hi = Math.max(...values);
  const span = hi - lo || hi || 1;
  const yMin = Math.max(0, lo - span * 0.25);
  const yMax = hi + span * 0.2;
  const t0 = points[0].at;
  const t1 = points[points.length - 1].at;
  const innerW = width - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;

  const x = (at: number) => PAD.left + (t1 === t0 ? innerW / 2 : ((at - t0) / (t1 - t0)) * innerW);
  const y = (v: number) => PAD.top + innerH - ((v - yMin) / (yMax - yMin)) * innerH;

  // Asking prices hold until they change, so the line steps rather than slopes.
  let path = "";
  points.forEach((p, i) => {
    const px = x(p.at);
    const py = y(Number(p.price));
    path += i === 0 ? `M${px},${py}` : `H${px}V${py}`;
  });

  const ticks = [...new Set([yMin + (yMax - yMin) * 0.15, (yMin + yMax) / 2, yMax - (yMax - yMin) * 0.12].map(nice))];
  const active = hover === null ? null : points[hover];

  const onMove = (e: React.PointerEvent<SVGRectElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const mx = e.clientX - rect.left + PAD.left;
    let best = 0;
    points.forEach((p, i) => {
      if (Math.abs(x(p.at) - mx) < Math.abs(x(points[best].at) - mx)) best = i;
    });
    setHover(best);
  };

  return (
    <div className={s.chart}>
      <div className={s.top}>
        <p className={s.legend}>
          <span className={s.ask} /> Asking
          <span className={s.sold} /> Sold
        </p>
        {currencies.length > 1 && (
          <div className={s.switch} role="radiogroup" aria-label="Currency">
            {currencies.map((c) => (
              <button key={c} role="radio" aria-checked={c === currency} onClick={() => setCurrency(c)}>
                {c}
              </button>
            ))}
          </div>
        )}
      </div>

      <div ref={box} className={s.plot}>
        <svg width={width} height={H} role="img" aria-label={`Price history in ${currency}, ${points.length} events`}>
          {ticks.map((v) => (
            <g key={v}>
              <line x1={PAD.left} x2={width - PAD.right} y1={y(v)} y2={y(v)} className={s.grid} />
              <text x={PAD.left - 10} y={y(v)} className={s.tick}>
                {fromRaw(BigInt(Math.round(v)), currency, 6)}
              </text>
            </g>
          ))}
          <path d={path} className={s.line} />
          {active && <line x1={x(active.at)} x2={x(active.at)} y1={PAD.top} y2={H - PAD.bottom} className={s.cross} />}
          {points.map((p, i) => {
            const cx = x(p.at);
            const cy = y(Number(p.price));
            return p.sale ? (
              <rect key={i} x={cx - 5} y={cy - 5} width={10} height={10} transform={`rotate(45 ${cx} ${cy})`} className={s.saleMark} />
            ) : (
              <circle key={i} cx={cx} cy={cy} r={4.5} className={s.askMark} />
            );
          })}
          <rect
            x={PAD.left - 12}
            y={0}
            width={innerW + 24}
            height={H}
            fill="transparent"
            onPointerMove={onMove}
            onPointerLeave={() => setHover(null)}
          />
        </svg>
        {active && (
          <div className={s.tip} style={{ left: Math.min(width - 170, Math.max(0, x(active.at) - 80)), top: Math.max(0, y(Number(active.price)) - 70) }}>
            <b>
              {fromRaw(active.price, currency)} {currency}
            </b>
            <span>
              {active.sale ? "Sold" : active.kind === "repriced" ? "Repriced" : "Listed"} · <Ago at={active.at} />
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
