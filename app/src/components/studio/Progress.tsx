"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { StepLabel } from "@/components/shell/StepLabel";
import type { StepState } from "@/wallet/batch";
import c from "./create.module.css";

/** A row is either a wallet step (its batch state) or plain text for work that happens off chain. */
export type ProgressRow = { key: string; label: string; state?: StepState; done?: string; text?: string; finished?: boolean };

/**
 * What happens after the main button, one row per step, in a modal that can't
 * be dismissed while something is in flight. `result` replaces the rows once
 * the work is through.
 */
export function ProgressDialog({
  open,
  title,
  rows,
  busy,
  note,
  error,
  result,
  onClose,
}: {
  open: boolean;
  title: string;
  rows: ProgressRow[];
  busy: boolean;
  note?: string | null;
  error?: string | null;
  result?: ReactNode;
  onClose: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className={c.dialog}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) onClose();
      }}
    >
      {open &&
        (result ?? (
          <div className={c.dialogBody}>
            <h2>{title}</h2>
            <ol className={c.steps}>
              {rows.map((row) => {
                const waiting = !row.finished && !row.text && (!row.state || row.state.stage === "queued");
                return (
                  <li key={row.key} data-state={waiting ? "waiting" : undefined}>
                    <span>{row.label}</span>
                    {row.finished ? (
                      <span className={c.live} data-tone="ok">
                        Done
                      </span>
                    ) : row.text ? (
                      <span className={c.live}>{row.text}</span>
                    ) : row.state ? (
                      <StepLabel state={row.state} done={row.done ?? "Done"} />
                    ) : (
                      <span className={c.live}>Waiting</span>
                    )}
                  </li>
                );
              })}
            </ol>
            {note && <p className={c.help}>{note}</p>}
            {error && <p className={c.error}>{error}</p>}
            {!busy && (
              <div className={c.dialogActions}>
                <button className={c.secondary} onClick={onClose}>
                  Close
                </button>
              </div>
            )}
          </div>
        ))}
    </dialog>
  );
}
