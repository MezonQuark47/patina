"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";

import { fromRaw } from "@/chain/amount";
import { explorer } from "@/chain/network";
import { short } from "@/lib/format";
import { useBalances, useSession } from "@/wallet/useSession";
import { Avatar } from "./Avatar";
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
          {waiting ? "Waiting for wallet…" : (error ?? "Connect wallet")}
        </button>
      </div>
    );
  }

  const close = () => setOpen(false);

  return (
    <div className={s.root} ref={ref}>
      <button className={s.chip} onClick={() => setOpen((v) => !v)} aria-expanded={open}>
        <Avatar address={address} size={26} />
        <span className={s.bal}>{balances ? `${fromRaw(balances.thru, "THRU")} THRU` : "…"}</span>
      </button>
      {open && (
        <div className={s.menu} role="menu">
          <div className={s.who}>
            <Avatar address={address} size={36} />
            <div>
              <b>{short(address, 6, 4)}</b>
              <span>Thru betanet</span>
            </div>
          </div>
          <Link href={`/u/${address}`} className={s.item} onClick={close}>
            Profile
          </Link>
          <Link href={`/u/${address}#offers`} className={s.item} onClick={close}>
            Offers
          </Link>
          <Link href={`/u/${address}#watching`} className={s.item} onClick={close}>
            Watchlist
          </Link>
          <Link href="/studio" className={s.item} onClick={close}>
            Create
          </Link>
          <a className={s.item} href={explorer.address(address)} target="_blank" rel="noreferrer">
            View on Thru Scan
          </a>
          <button
            className={s.item}
            onClick={() => {
              navigator.clipboard?.writeText(address);
              close();
            }}
          >
            Copy address
          </button>
          <button
            className={`${s.item} ${s.quiet}`}
            onClick={() => {
              close();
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
