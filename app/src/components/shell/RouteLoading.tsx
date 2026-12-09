import s from "./RouteLoading.module.css";

/** Shown the moment a route is opened, while its data streams in from betanet. */
export function RouteLoading({ label }: { label: string }) {
  return (
    <main className={s.wrap} aria-busy="true" aria-live="polite">
      <span className={s.bar} aria-hidden />
      <p className={s.label}>
        <span className={s.pip} aria-hidden />
        {label}
      </p>
      <div className={s.ghost} aria-hidden>
        <span />
        <span />
        <span />
      </div>
    </main>
  );
}
