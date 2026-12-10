import s from "./Change.module.css";

/** A signed percent, coloured by direction and always spelled with its sign so colour is never the only cue. */
export function Change({ value }: { value: number | null }) {
  if (value === null || !Number.isFinite(value)) return <span className={s.flat}>—</span>;
  const rounded = Math.abs(value) >= 100 ? Math.round(value) : Math.round(value * 10) / 10;
  if (rounded === 0) return <span className={s.flat}>0%</span>;
  return (
    <span className={rounded > 0 ? s.up : s.down}>
      {rounded > 0 ? "+" : "−"}
      {Math.abs(rounded).toLocaleString("en-US")}%
    </span>
  );
}
