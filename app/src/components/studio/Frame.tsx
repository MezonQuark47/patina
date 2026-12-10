"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { useSession } from "@/wallet/useSession";
import s from "./Studio.module.css";
import c from "./create.module.css";

export function ArrowLeft() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M13 8H3M7.5 3.5 3 8l4.5 4.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Chevron({ down = false }: { down?: boolean }) {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden style={down ? undefined : { transform: "rotate(-90deg)" }}>
      <path d="M3.5 5.25 7 8.75l3.5-3.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function UploadIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden>
      <path d="M14 18V5m0 0-5 5m5-5 5 5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M5 17v3.5A2.5 2.5 0 0 0 7.5 23h13a2.5 2.5 0 0 0 2.5-2.5V17" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

/** Every create page asks for a wallet first: what you make belongs to it. */
export function WalletGate({ children }: { children: ReactNode }) {
  const { address, signIn } = useSession();
  if (address) return <>{children}</>;
  return (
    <section className={s.gate}>
      <p>Connect your wallet to create collections and mint NFTs. Everything you create belongs to your wallet.</p>
      <button onClick={() => signIn().catch(() => undefined)}>Connect wallet</button>
    </section>
  );
}

/**
 * One create task on its own page: where you are, the artwork on the left,
 * the details on the right, and the way out or forward pinned to the bottom.
 */
export function CreateFrame({
  step,
  title,
  intro,
  aside,
  children,
  bar,
}: {
  step: string;
  title: string;
  intro?: ReactNode;
  aside: ReactNode;
  children: ReactNode;
  bar: ReactNode;
}) {
  return (
    <div className={c.frame}>
      <nav className={c.crumbs} aria-label="Breadcrumb">
        <Link href="/studio" className={c.back} aria-label="Back to Create">
          <ArrowLeft />
        </Link>
        <Link href="/studio">Create</Link>
        <Chevron />
        <span aria-current="page">{step}</span>
      </nav>
      <div className={c.columns}>
        <div className={c.aside}>
          <div className={c.asideInner}>{aside}</div>
        </div>
        <div className={c.main}>
          <header className={c.head}>
            <h1>{title}</h1>
            {intro && <p>{intro}</p>}
          </header>
          {children}
        </div>
      </div>
      <div className={c.bar}>{bar}</div>
    </div>
  );
}

export function Section({ title, help, children }: { title?: string; help?: ReactNode; children: ReactNode }) {
  return (
    <section className={c.section}>
      {(title || help) && (
        <div className={c.sectionHead}>
          {title && <h2>{title}</h2>}
          {help && <p>{help}</p>}
        </div>
      )}
      {children}
    </section>
  );
}

/** A labelled control with a line of help under it. `as="div"` for controls that are not form inputs. */
export function Field({
  label,
  note,
  help,
  as = "label",
  children,
}: {
  label: string;
  note?: string;
  help?: ReactNode;
  as?: "label" | "div";
  children: ReactNode;
}) {
  const Tag = as;
  return (
    <Tag className={c.field}>
      <span className={c.label}>
        {label}
        {note && <small>{note}</small>}
      </span>
      {children}
      {help && <span className={c.help}>{help}</span>}
    </Tag>
  );
}
