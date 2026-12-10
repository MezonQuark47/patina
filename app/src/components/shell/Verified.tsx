import s from "./Verified.module.css";

/** The verified seal: a scalloped rosette with a check, sized to sit beside a name. */
export function Verified({ size = 18, title = "Verified collection" }: { size?: number; title?: string }) {
  return (
    <svg className={s.seal} viewBox="0 0 24 24" width={size} height={size} role="img" aria-label={title}>
      <title>{title}</title>
      <path
        d="M12 1.6l2.4 1.8 3-.2 1 2.8 2.6 1.6-.7 2.9 1.2 2.7-2.2 2 .1 3-2.9.8-1.5 2.6-2.9-.8L12 22.4l-2.1-1.8-2.9.8-1.5-2.6-2.9-.8.1-3-2.2-2 1.2-2.7-.7-2.9 2.6-1.6 1-2.8 3 .2Z"
        className={s.body}
      />
      <path d="M7.6 12.3l3 3 5.8-6.2" className={s.tick} />
    </svg>
  );
}
