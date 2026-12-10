"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import s from "./error.module.css";

/** When each page last retried on its own; a failure soon after that waits for the visitor. */
const retried = new Map<string, number>();
const AGAIN_AFTER_MS = 30_000;

/**
 * Pages read the chain as they render, and a read can time out when the node is
 * busy. That is usually gone a moment later, so the first failure on a page
 * retries by itself; only a second one asks the visitor.
 */
export default function PageError({ error, retry }: { error: unknown; retry: () => void }) {
  const path = usePathname();
  const [auto, setAuto] = useState(() => Date.now() - (retried.get(path) ?? 0) > AGAIN_AFTER_MS);

  useEffect(() => {
    console.error(error);
  }, [error]);

  useEffect(() => {
    if (!auto) return;
    retried.set(path, Date.now());
    const id = setTimeout(() => {
      setAuto(false);
      retry();
    }, 1200);
    return () => clearTimeout(id);
  }, [auto, path, retry]);

  return (
    <main className={s.page}>
      <div className={s.card} role="alert" aria-live="polite">
        {auto ? (
          <>
            <span className={s.spinner} aria-hidden />
            <h1>Still reading from Thru…</h1>
            <p>The network was slow to answer. Trying again.</p>
          </>
        ) : (
          <>
            <h1>Thru didn&apos;t answer in time</h1>
            <p>This page reads live from the chain, and the network was too slow to reply just now. Trying again usually works.</p>
            <div className={s.actions}>
              <button className={s.primary} onClick={() => retry()}>
                Try again
              </button>
              <Link href="/market" className={s.secondary}>
                Back to Explore
              </Link>
            </div>
          </>
        )}
      </div>
    </main>
  );
}
