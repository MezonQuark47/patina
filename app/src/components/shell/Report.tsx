"use client";

import { useState } from "react";

import { CONTACT, mailto } from "@/lib/contact";
import { Popover } from "./Popover";
import a from "./actions.module.css";

const REASONS = [
  "Copies another artist's work",
  "Pretends to be another collection",
  "Scam or phishing link",
  "Offensive or illegal content",
  "Something else",
];

/**
 * Reports go out as an email the visitor sends themselves, so the address
 * that reaches us is theirs to choose and nothing is stored on our side.
 */
export function Report({ kind, name, address }: { kind: "item" | "collection"; name: string; address: string }) {
  const [reason, setReason] = useState(REASONS[0]);
  const [details, setDetails] = useState("");

  const href = () =>
    mailto(
      `Report: ${kind} ${name}`,
      [
        `Reason: ${reason}`,
        `${kind === "item" ? "Item" : "Collection"}: ${name}`,
        `Address: ${address}`,
        `Page: ${typeof window === "undefined" ? "" : window.location.href}`,
        "",
        details.trim() || "(no details)",
      ].join("\n"),
    );

  return (
    <Popover
      label={`Report this ${kind}`}
      className={a.action}
      button={
        <>
          <svg viewBox="0 0 20 20" width="15" height="15" aria-hidden>
            <path d="M4.5 17.5V3M4.5 3.5h9.2l-1.8 3.4 1.8 3.4H4.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
          </svg>
          Report
        </>
      }
    >
      {(close) => (
        <div className={a.form}>
          <div>
            <p className={a.title}>Report this {kind}</p>
            <p className={a.note}>We read every report. A collection caught copying or impersonating others loses its verified badge.</p>
          </div>
          <fieldset className={a.choices}>
            <legend className="sr-only">Reason</legend>
            {REASONS.map((r) => (
              <label key={r}>
                <input type="radio" name="reason" checked={reason === r} onChange={() => setReason(r)} />
                {r}
              </label>
            ))}
          </fieldset>
          <label className={a.field}>
            <span>Details (optional)</span>
            <textarea rows={3} value={details} onChange={(e) => setDetails(e.target.value.slice(0, 1200))} placeholder="Links to the original work, what looks wrong…" />
          </label>
          <div className={a.buttons}>
            <a className={a.primary} href={href()} onClick={() => setTimeout(close, 300)}>
              Email the report
            </a>
            <a className={a.secondary} href={CONTACT.xUrl} target="_blank" rel="noreferrer">
              Message on X
            </a>
          </div>
          <p className={a.small}>
            Opens your mail app addressed to {CONTACT.email}. The {kind} address is filled in for you.
          </p>
        </div>
      )}
    </Popover>
  );
}
