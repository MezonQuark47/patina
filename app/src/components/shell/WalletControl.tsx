"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { fromRaw } from "@/chain/amount";
import { explorer } from "@/chain/network";
import { short } from "@/lib/format";
import { useBalances, useSession } from "@/wallet/useSession";
import s from "./WalletControl.module.css";

export function WalletControl() {
  const { address, signIn, disconnect, isConnecting } = useSession();
  const balances = useBalances(null);
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [asked, setAsked] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const waiting = asked && isConnecting;

  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("pointerdown", close);
    return () => window.removeEventListener("pointerdown", close);
  }, [open]);

  if (!address) {
    return (
      <div className={s.root}>
        <button
          className={s.connect}
          disabled={waiting}
          onClick={async () => {
            setError(null);
            setAsked(true);
            try {
              await signIn();
            } catch (err) {
              setError(/reject|cancel/i.test(String(err)) ? null : "Wallet unavailable");
            } finally {
              setAsked(false);
            }
          }}
        >
          <span className={s.dot} data-pulse={waiting} />
          {waiting ? "Waiting for wallet" : (error ?? "Connect wallet")}
        </button>
      </div>
    );
  }

  return (
    <div className={s.root} ref={ref}>
      <button className={s.chip} onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        <span className={s.dot} data-on />
        <span className={s.addr}>{short(address)}</span>
        <span className={s.bal}>{balances ? `${fromRaw(balances.thru, "THRU")} THRU` : "…"}</span>
      </button>
      {open && (
        <div className={s.menu} role="menu">
          <Link href="/vault" className={s.item} onClick={() => setOpen(false)}>
            Your vault
          </Link>
          <a className={s.item} href={explorer.address(address)} target="_blank" rel="noreferrer">
            View on Thru Scan →
          </a>
          <button
            className={s.item}
            onClick={() => {
              navigator.clipboard?.writeText(address);
              setOpen(false);
            }}
          >
            Copy address
          </button>
          <button
            className={`${s.item} ${s.quiet}`}
            onClick={() => {
              setOpen(false);
              disconnect();
            }}
          >
            Disconnect
          </button>
        </div>
      )}
    </div>
  );
}
