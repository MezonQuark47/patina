import { explorer } from "@/chain/network";
import type { StepState } from "@/wallet/batch";
import s from "./StepLabel.module.css";

/** One step of a batch run, as a short status in a list row. */
export function StepLabel({ state, done }: { state: StepState | undefined; done: string }) {
  if (!state) return null;
  switch (state.stage) {
    case "queued":
      return <span className={s.step}>Waiting</span>;
    case "sign":
      return (
        <span className={s.step} data-live>
          Confirm in wallet
        </span>
      );
    case "submit":
      return (
        <span className={s.step} data-live>
          Settling
        </span>
      );
    case "done":
      return (
        <a className={s.step} data-tone="ok" href={explorer.tx(state.signature)} target="_blank" rel="noreferrer">
          {done} →
        </a>
      );
    default:
      return (
        <span className={s.step} data-tone="bad" title={state.message}>
          {state.message}
        </span>
      );
  }
}
