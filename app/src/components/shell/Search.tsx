"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import { fromRaw } from "@/chain/amount";
import type { Currency } from "@/chain/network";
import type { PieceMeta } from "@/chain/metadata";
import { Artwork } from "@/components/piece/Artwork";
import { short } from "@/lib/format";
import { Verified } from "./Verified";
import s from "./Search.module.css";

type Result = {
  collections: {
    address: string;
    name: string | null;
    listed: number;
    verified: boolean;
    floor: { THRU: string | null; THRUSD: string | null };
    cover: { address: string; meta: PieceMeta };
  }[];
  items: {
    address: string;
    name: string | null;
    id: string;
    collection: string | null;
    verified: boolean;
    meta: PieceMeta;
    listing: { price: string; currency: Currency } | null;
  }[];
  account: string | null;
};

const EMPTY: Result = { collections: [], items: [], account: null };

const floorText = (f: Result["collections"][number]["floor"]) =>
  f.THRUSD ? `${fromRaw(BigInt(f.THRUSD), "THRUSD")} THRUSD` : f.THRU ? `${fromRaw(BigInt(f.THRU), "THRU")} THRU` : "No listings";

export function Search() {
  const router = useRouter();
  const box = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [res, setRes] = useState<Result>(EMPTY);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const typing = e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement;
      if (e.key === "/" && !typing) {
        e.preventDefault();
        input.current?.focus();
      }
      if (e.key === "Escape") {
        setOpen(false);
        input.current?.blur();
      }
    };
    const away = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener("keydown", key);
    window.addEventListener("pointerdown", away);
    return () => {
      window.removeEventListener("keydown", key);
      window.removeEventListener("pointerdown", away);
    };
  }, []);

  useEffect(() => {
    const term = q.trim();
    if (term.length < 2) return;
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      setLoading(true);
      try {
        const r = await fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: ctrl.signal });
        if (r.ok) setRes(await r.json());
      } catch {
        // A newer keystroke aborted this one.
      } finally {
        if (!ctrl.signal.aborted) setLoading(false);
      }
    }, 180);
    return () => {
      ctrl.abort();
      clearTimeout(t);
    };
  }, [q]);

  const shown = q.trim().length >= 2 ? res : EMPTY;
  const close = () => {
    setOpen(false);
    setQ("");
  };
  const go = (href: string) => {
    close();
    router.push(href);
  };
  const first =
    shown.account ? `/u/${shown.account}` : shown.collections[0] ? `/collection/${shown.collections[0].address}` : shown.items[0] ? `/item/${shown.items[0].address}` : null;
  const nothing = !loading && q.trim().length >= 2 && !shown.account && !shown.collections.length && !shown.items.length;

  return (
    <div className={s.search} ref={box} data-open={open && q.trim().length >= 2}>
      <form
        className={s.field}
        role="search"
        onSubmit={(e) => {
          e.preventDefault();
          if (first) go(first);
        }}
      >
        <svg viewBox="0 0 20 20" aria-hidden className={s.icon}>
          <circle cx="8.5" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
          <path d="M13 13l4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
        <input
          ref={input}
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          placeholder="Search collections, items and accounts"
          aria-label="Search"
          spellCheck={false}
        />
        <kbd className={s.kbd}>/</kbd>
      </form>

      <div className={s.panel} role="listbox">
        {shown.account && (
          <div className={s.group}>
            <p className={s.k}>Account</p>
            <Link href={`/u/${shown.account}`} className={s.row} onClick={close}>
              <span className={s.dot} />
              <span className={s.name}>{short(shown.account, 8, 6)}</span>
              <span className={s.meta}>View profile</span>
            </Link>
          </div>
        )}
        {shown.collections.length > 0 && (
          <div className={s.group}>
            <p className={s.k}>Collections</p>
            {shown.collections.map((c) => (
              <Link key={c.address} href={`/collection/${c.address}`} className={s.row} onClick={close}>
                <span className={s.thumb}>
                  <Artwork meta={c.cover.meta} address={c.cover.address} size={96} alt="" />
                </span>
                <span className={s.name}>
                  {c.name ?? "Untitled collection"} {c.verified && <Verified size={14} />}
                </span>
                <span className={s.meta}>
                  Floor {floorText(c.floor)} · {c.listed} listed
                </span>
              </Link>
            ))}
          </div>
        )}
        {shown.items.length > 0 && (
          <div className={s.group}>
            <p className={s.k}>Items</p>
            {shown.items.map((i) => (
              <Link key={i.address} href={`/item/${i.address}`} className={s.row} onClick={close}>
                <span className={s.thumb}>
                  <Artwork meta={i.meta} address={i.address} size={96} alt="" />
                </span>
                <span className={s.name}>{i.name ?? `#${i.id}`}</span>
                <span className={s.meta}>
                  {i.collection ?? "Untitled collection"}
                  {i.listing ? ` · ${fromRaw(BigInt(i.listing.price), i.listing.currency)} ${i.listing.currency}` : ""}
                </span>
              </Link>
            ))}
          </div>
        )}
        {loading && <p className={s.note}>Searching…</p>}
        {nothing && <p className={s.note}>No collections, items or accounts match “{q.trim()}”.</p>}
      </div>
    </div>
  );
}
