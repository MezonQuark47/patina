"use client";

import { useEffect, useMemo, useRef, useState } from "react";

import type { Analytics as Data, Range, Sale } from "@/chain/analytics";
import { fromRaw } from "@/chain/amount";
import { HISTORY_NOTE, type Currency } from "@/chain/network";
import { Change } from "@/components/explore/Change";
import s from "./Analytics.module.css";

type Ask = { price: string; currency: Currency };

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const SPAN: Record<Exclude<Range, "all">, number> = {
  "1d": DAY,
  "7d": 7 * DAY,
  "30d": 30 * DAY,
};
const RANGE_LABEL: Record<Range, string> = {
  "1d": "24 hours",
  "7d": "7 days",
  "30d": "30 days",
  all: "All time",
};

const dayFmt = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
});
const hourFmt = new Intl.DateTimeFormat("en-US", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});
const fullFmt = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

function useWidth() {
  const ref = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(640);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setWidth(Math.max(280, Math.round(entry.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width] as const;
}

/** Round steps (1, 2, 5 × 10ⁿ) from zero up past the largest value. */
function yTicks(max: number, count = 4) {
  if (max <= 0) return [0, 1];
  const raw = max / count;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const n = raw / mag;
  const step = (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * mag;
  const out: number[] = [];
  for (let v = 0; v <= max + step * 0.999; v += step) out.push(v);
  return out;
}

const label = (v: number, c: Currency) => fromRaw(BigInt(Math.round(v)), c, 6);
const price = (raw: string, c: Currency) => `${fromRaw(BigInt(raw), c)} ${c}`;

const PAD = { top: 14, right: 16, bottom: 28, left: 72 };

export function Analytics({ data, asks, names }: { data: Data; asks: Ask[]; names: Record<string, string> }) {
  const currencies = useMemo(
    () =>
      (["THRUSD", "THRU"] as const).filter(
        (c) => data.sales.some((x) => x.currency === c) || data.floor[c].some((f) => f.floor) || asks.some((a) => a.currency === c),
      ),
    [data, asks],
  );
  const [currency, setCurrency] = useState<Currency>(currencies[0] ?? "THRUSD");
  const [range, setRange] = useState<Range>("all");

  const start = useMemo(() => {
    if (range !== "all") return data.now - SPAN[range];
    const first = [...data.floor[currency].filter((f) => f.floor).map((f) => f.at), ...data.sales.filter((x) => x.currency === currency).map((x) => x.at)];
    return first.length ? Math.min(...first) - HOUR : data.now - 7 * DAY;
  }, [range, data, currency]);

  const sales = useMemo(() => data.sales.filter((x) => x.currency === currency && x.at >= start), [data.sales, currency, start]);
  const w = data.windows[range];
  const volume = BigInt(w.volume[currency] ?? "0");
  const count = sales.length;
  const average = count ? volume / BigInt(count) : null;

  if (!currencies.length) {
    return (
      <div className={s.blank}>
        <p>No market history yet.</p>
        <span>Charts appear here once pieces from this collection are listed or sold.</span>
      </div>
    );
  }

  return (
    <div className={s.wrap}>
      <div className={s.tools}>
        <div className={s.seg} role="radiogroup" aria-label="Time range">
          {(Object.keys(RANGE_LABEL) as Range[]).map((r) => (
            <button key={r} role="radio" aria-checked={range === r} onClick={() => setRange(r)}>
              {r === "all" ? "All" : r}
            </button>
          ))}
        </div>
        {currencies.length > 1 && (
          <div className={s.seg} role="radiogroup" aria-label="Currency">
            {currencies.map((c) => (
              <button key={c} role="radio" aria-checked={currency === c} onClick={() => setCurrency(c)}>
                {c}
              </button>
            ))}
          </div>
        )}
      </div>
      {range !== "1d" && <p className={s.history}>{HISTORY_NOTE}</p>}

      <dl className={s.stats}>
        <div>
          <dt>Volume</dt>
          <dd>{price(volume.toString(), currency)}</dd>
          <small>{RANGE_LABEL[range]}</small>
        </div>
        <div>
          <dt>Sales</dt>
          <dd>{count}</dd>
          <small>{RANGE_LABEL[range]}</small>
        </div>
        <div>
          <dt>Average sale</dt>
          <dd>{average === null ? "—" : price(average.toString(), currency)}</dd>
          <small>{RANGE_LABEL[range]}</small>
        </div>
        <div>
          <dt>Floor change</dt>
          <dd>
            <Change value={w.change[currency]} />
          </dd>
          <small>{RANGE_LABEL[range]}</small>
        </div>
      </dl>

      <FloorChart data={data} sales={sales} currency={currency} start={start} range={range} names={names} />

      <div className={s.pair}>
        <VolumeChart sales={sales} currency={currency} start={start} end={data.now} range={range} />
        <Distribution asks={asks.filter((a) => a.currency === currency)} currency={currency} />
      </div>
    </div>
  );
}

function FloorChart({
  data,
  sales,
  currency,
  start,
  range,
  names,
}: {
  data: Data;
  sales: Sale[];
  currency: Currency;
  start: number;
  range: Range;
  names: Record<string, string>;
}) {
  const [box, width] = useWidth();
  const [hover, setHover] = useState<number | null>(null);
  const [table, setTable] = useState(false);
  const H = 260;

  // The floor standing when the window opens, every change inside it, and the floor now.
  const steps = useMemo(() => {
    let initial: string | null = null;
    const inside: { at: number; floor: string | null }[] = [];
    for (const f of data.floor[currency]) {
      if (f.at <= start) initial = f.floor;
      else inside.push(f);
    }
    const last = inside.length ? inside[inside.length - 1].floor : initial;
    return [{ at: start, floor: initial }, ...inside, { at: data.now, floor: last }];
  }, [data, currency, start]);

  const values = [...steps.filter((f) => f.floor).map((f) => Number(f.floor)), ...sales.map((x) => Number(x.price))];
  const ticks = yTicks(Math.max(0, ...values) * 1.08);
  const yMax = ticks[ticks.length - 1];
  const innerW = width - PAD.left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const x = (at: number) => PAD.left + ((at - start) / Math.max(1, data.now - start)) * innerW;
  const y = (v: number) => PAD.top + innerH - (v / yMax) * innerH;

  // Asks hold until they change, so the floor steps; gaps where nothing was listed stay empty.
  let path = "";
  let pen = false;
  steps.forEach((f, i) => {
    const px = x(f.at);
    if (f.floor === null) {
      pen = false;
      return;
    }
    const py = y(Number(f.floor));
    if (!pen) path += `M${px},${py}`;
    else path += `H${px}V${py}`;
    pen = true;
    const next = steps[i + 1];
    if (next && next.floor === null) path += `H${x(next.at)}`;
  });

  const xTicks = Array.from({ length: 5 }, (_, i) => start + ((data.now - start) * i) / 4);
  const fmt = range === "1d" ? hourFmt : dayFmt;

  const at = hover === null ? null : start + ((hover - PAD.left) / innerW) * (data.now - start);
  const floorThen = at === null ? null : ([...steps].reverse().find((f) => f.at <= at)?.floor ?? null);
  const near =
    at === null
      ? null
      : sales.reduce<Sale | null>(
          (best, x0) => (Math.abs(x(x0.at) - hover!) < 10 && (!best || Math.abs(x(x0.at) - hover!) < Math.abs(x(best.at) - hover!)) ? x0 : best),
          null,
        );

  return (
    <section className={s.card}>
      <header className={s.cardHead}>
        <div>
          <h3>Floor price and sales</h3>
          <p className={s.legend}>
            <span className={s.keyLine} /> Floor
            <span className={s.keyDiamond} /> Sale
          </p>
        </div>
        <button className={s.link} onClick={() => setTable((v) => !v)} aria-pressed={table}>
          {table ? "Show chart" : "Show as table"}
        </button>
      </header>

      {table ? (
        <SalesTable sales={sales} currency={currency} names={names} />
      ) : (
        <div ref={box} className={s.plot}>
          <svg width={width} height={H} role="img" aria-label={`Floor price and ${sales.length} sales in ${currency}`}>
            {ticks.map((v) => (
              <g key={v}>
                <line x1={PAD.left} x2={width - PAD.right} y1={y(v)} y2={y(v)} className={s.grid} />
                <text x={PAD.left - 10} y={y(v)} className={s.yTick}>
                  {label(v, currency)}
                </text>
              </g>
            ))}
            {xTicks.map((t, i) => (
              <text key={t} x={x(t)} y={H - 8} className={s.xTick} data-edge={i === 0 ? "start" : i === 4 ? "end" : undefined}>
                {fmt.format(t)}
              </text>
            ))}
            {hover !== null && <line x1={hover} x2={hover} y1={PAD.top} y2={H - PAD.bottom} className={s.cross} />}
            <path d={path} className={s.floor} />
            {sales.map((x0, i) => {
              const cx = x(x0.at);
              const cy = y(Number(x0.price));
              return (
                <rect
                  key={i}
                  x={cx - 5}
                  y={cy - 5}
                  width={10}
                  height={10}
                  rx={1.5}
                  transform={`rotate(45 ${cx} ${cy})`}
                  className={s.sale}
                  data-on={near === x0}
                />
              );
            })}
            <rect
              x={PAD.left}
              y={0}
              width={innerW}
              height={H}
              fill="transparent"
              onPointerMove={(e) =>
                setHover(Math.max(PAD.left, Math.min(PAD.left + innerW, e.clientX - e.currentTarget.getBoundingClientRect().left + PAD.left)))
              }
              onPointerLeave={() => setHover(null)}
            />
          </svg>
          {at !== null && hover !== null && (
            <div className={s.tip} style={{ left: Math.min(hover + 14, width - 210), top: 12 }}>
              <span>{fullFmt.format(near ? near.at : at)}</span>
              <b>Floor {floorThen ? price(floorThen, currency) : "none listed"}</b>
              {near && (
                <b>
                  Sale {price(near.price, currency)}
                  <em>{names[near.nft] ?? "Item"}</em>
                </b>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function SalesTable({ sales, currency, names }: { sales: Sale[]; currency: Currency; names: Record<string, string> }) {
  if (!sales.length) return <p className={s.none}>No sales in this period.</p>;
  return (
    <table className={s.table}>
      <thead>
        <tr>
          <th>Date</th>
          <th>Item</th>
          <th>Price</th>
        </tr>
      </thead>
      <tbody>
        {[...sales]
          .reverse()
          .slice(0, 60)
          .map((x0, i) => (
            <tr key={i}>
              <td>{fullFmt.format(x0.at)}</td>
              <td>{names[x0.nft] ?? "Item"}</td>
              <td>{price(x0.price, currency)}</td>
            </tr>
          ))}
      </tbody>
    </table>
  );
}

function VolumeChart({ sales, currency, start, end, range }: { sales: Sale[]; currency: Currency; start: number; end: number; range: Range }) {
  const [box, width] = useWidth();
  const [hover, setHover] = useState<number | null>(null);
  const H = 200;

  const buckets = useMemo(() => {
    const size = range === "1d" ? HOUR : end - start > 90 * DAY ? 7 * DAY : DAY;
    const first = new Date(start);
    if (size === HOUR) first.setMinutes(0, 0, 0);
    else first.setHours(0, 0, 0, 0);
    const out: { at: number; volume: bigint; count: number }[] = [];
    for (let t = first.getTime(); t <= end; t += size) out.push({ at: t, volume: 0n, count: 0 });
    for (const x0 of sales) {
      const i = Math.min(out.length - 1, Math.max(0, Math.floor((x0.at - out[0].at) / size)));
      out[i].volume += BigInt(x0.price);
      out[i].count += 1;
    }
    return { size, out };
  }, [sales, start, end, range]);

  const ticks = yTicks(Math.max(0, ...buckets.out.map((b) => Number(b.volume))));
  const yMax = ticks[ticks.length - 1];
  const left = 64;
  const innerW = width - left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const slot = innerW / buckets.out.length;
  const barW = Math.max(2, slot - 2);
  const y = (v: number) => PAD.top + innerH - (v / yMax) * innerH;
  const fmt = buckets.size === HOUR ? hourFmt : dayFmt;
  const every = Math.ceil(buckets.out.length / 6);
  const active = hover === null ? null : buckets.out[hover];

  return (
    <section className={s.card}>
      <header className={s.cardHead}>
        <h3>Volume</h3>
        <span className={s.unit}>{buckets.size === HOUR ? "per hour" : buckets.size === DAY ? "per day" : "per week"}</span>
      </header>
      {!sales.length ? (
        <p className={s.none}>No sales in this period.</p>
      ) : (
        <div ref={box} className={s.plot}>
          <svg width={width} height={H} role="img" aria-label={`Sales volume in ${currency}`}>
            {ticks.map((v) => (
              <g key={v}>
                <line x1={left} x2={width - PAD.right} y1={y(v)} y2={y(v)} className={s.grid} />
                <text x={left - 10} y={y(v)} className={s.yTick}>
                  {label(v, currency)}
                </text>
              </g>
            ))}
            {buckets.out.map((b, i) => {
              const v = Number(b.volume);
              const h = v ? Math.max(3, innerH - (y(v) - PAD.top)) : 0;
              const bx = left + i * slot + (slot - barW) / 2;
              return (
                <g key={b.at}>
                  {v > 0 && <path d={bar(bx, PAD.top + innerH, barW, h)} className={s.bar} data-on={hover === i} />}
                  {i % every === 0 && (
                    <text x={bx + barW / 2} y={H - 8} className={s.xTick}>
                      {fmt.format(b.at)}
                    </text>
                  )}
                  <rect
                    x={left + i * slot}
                    y={PAD.top}
                    width={slot}
                    height={innerH}
                    fill="transparent"
                    onPointerEnter={() => setHover(i)}
                    onPointerLeave={() => setHover(null)}
                  />
                </g>
              );
            })}
          </svg>
          {active && hover !== null && (
            <div
              className={s.tip}
              style={{
                left: Math.min(left + hover * slot + slot + 8, width - 190),
                top: 8,
              }}
            >
              <span>{buckets.size === HOUR ? fullFmt.format(active.at) : dayFmt.format(active.at)}</span>
              <b>{price(active.volume.toString(), currency)}</b>
              <span>
                {active.count} {active.count === 1 ? "sale" : "sales"}
              </span>
            </div>
          )}
        </div>
      )}
    </section>
  );
}

function Distribution({ asks, currency }: { asks: Ask[]; currency: Currency }) {
  const [box, width] = useWidth();
  const [hover, setHover] = useState<number | null>(null);
  const H = 200;

  const bins = useMemo(() => {
    const prices = asks.map((a) => BigInt(a.price)).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
    if (!prices.length) return [];
    const lo = prices[0];
    const hi = prices[prices.length - 1];
    const n = hi === lo ? 1 : Math.min(10, Math.max(4, Math.ceil(Math.sqrt(prices.length)) + 2));
    const step = hi === lo ? 1n : (hi - lo) / BigInt(n) + 1n;
    const out = Array.from({ length: n }, (_, i) => ({
      from: lo + step * BigInt(i),
      to: lo + step * BigInt(i + 1),
      count: 0,
    }));
    for (const p of prices) out[Math.min(n - 1, Number((p - lo) / step))].count += 1;
    if (hi === lo) out[0].to = hi;
    return out;
  }, [asks]);

  const max = Math.max(1, ...bins.map((b) => b.count));
  const ticks = yTicks(max, Math.min(4, max)).filter((t) => Number.isInteger(t));
  const yMax = ticks[ticks.length - 1];
  const left = 40;
  const innerW = width - left - PAD.right;
  const innerH = H - PAD.top - PAD.bottom;
  const slot = bins.length ? innerW / bins.length : innerW;
  const barW = Math.max(2, Math.min(64, slot - 2));
  const y = (v: number) => PAD.top + innerH - (v / yMax) * innerH;
  const active = hover === null ? null : bins[hover];

  return (
    <section className={s.card}>
      <header className={s.cardHead}>
        <h3>Listings by price</h3>
        <span className={s.unit}>{asks.length} listed now</span>
      </header>
      {bins.length ? (
        <div ref={box} className={s.plot}>
          <svg width={width} height={H} role="img" aria-label={`${asks.length} listings in ${currency} by price`}>
            {ticks.map((v) => (
              <g key={v}>
                <line x1={left} x2={width - PAD.right} y1={y(v)} y2={y(v)} className={s.grid} />
                <text x={left - 10} y={y(v)} className={s.yTick}>
                  {v}
                </text>
              </g>
            ))}
            {bins.map((b, i) => {
              const h = b.count ? innerH - (y(b.count) - PAD.top) : 0;
              const bx = left + i * slot + (slot - barW) / 2;
              return (
                <g key={i}>
                  {b.count > 0 && <path d={bar(bx, PAD.top + innerH, barW, h)} className={s.bar} data-on={hover === i} />}
                  {(i === 0 || i === bins.length - 1) && (
                    <text x={bx + barW / 2} y={H - 8} className={s.xTick} data-edge={bins.length > 1 ? (i === 0 ? "start" : "end") : undefined}>
                      {label(Number(i === 0 ? b.from : b.to), currency)}
                    </text>
                  )}
                  <rect
                    x={left + i * slot}
                    y={PAD.top}
                    width={slot}
                    height={innerH}
                    fill="transparent"
                    onPointerEnter={() => setHover(i)}
                    onPointerLeave={() => setHover(null)}
                  />
                </g>
              );
            })}
          </svg>
          {active && hover !== null && (
            <div
              className={s.tip}
              style={{
                left: Math.min(left + hover * slot + slot + 8, width - 200),
                top: 8,
              }}
            >
              <span>
                {price(active.from.toString(), currency)} – {price(active.to.toString(), currency)}
              </span>
              <b>
                {active.count} {active.count === 1 ? "listing" : "listings"}
              </b>
            </div>
          )}
        </div>
      ) : (
        <p className={s.none}>Nothing is listed in {currency} right now.</p>
      )}
    </section>
  );
}

/** A bar standing on the baseline with only its top corners rounded. */
function bar(x: number, base: number, w: number, h: number) {
  const r = Math.min(4, w / 2, h);
  const top = base - h;
  return `M${x},${base}V${top + r}Q${x},${top} ${x + r},${top}H${x + w - r}Q${x + w},${top} ${x + w},${top + r}V${base}Z`;
}
