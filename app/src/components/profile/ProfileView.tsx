"use client";

import Link from "next/link";
import { useState } from "react";

import type { Profile } from "@/chain/server";
import { ActivityList } from "@/components/activity/ActivityList";
import { PieceCard } from "@/components/piece/PieceCard";
import { useSession } from "@/wallet/useSession";
import s from "./ProfileView.module.css";

type Tab = "held" | "listed" | "collections" | "activity";

export function ProfileView({ address, profile }: { address: string; profile: Profile }) {
  const { address: me } = useSession();
  const selling = profile.auctions.filter((a) => a.seller === address);
  const onShelf = profile.listed.length + selling.length;
  const [tab, setTab] = useState<Tab>(profile.held.length || !onShelf ? "held" : "listed");

  const tabs: [Tab, string, number][] = [
    ["held", "Holding", profile.held.length],
    ["listed", "On the shelf", onShelf],
    ["collections", "Collections", profile.collections.length],
    ["activity", "Activity", profile.activity.length],
  ];

  return (
    <section className={s.view}>
      {me === address && (
        <p className={s.you}>
          This is your public page. Balances and selling tools live in <Link href="/vault">your vault →</Link>
        </p>
      )}

      <div className={s.tabs} role="tablist">
        {tabs.map(([key, label, n]) => (
          <button key={key} role="tab" aria-selected={tab === key} onClick={() => setTab(key)}>
            {label} <sup>{n}</sup>
          </button>
        ))}
      </div>

      {tab === "held" &&
        (profile.held.length ? (
          <div className={s.grid}>
            {profile.held.map((p) => (
              <PieceCard key={p.address} piece={p} note="Not listed" />
            ))}
          </div>
        ) : (
          <p className={s.empty}>Not holding anything right now.</p>
        ))}

      {tab === "listed" &&
        (onShelf ? (
          <div className={s.grid}>
            {selling.map((a) => (
              <PieceCard key={a.address} piece={a.piece} auction={{ bid: a.bid, reserve: a.reserve, currency: a.currency, endsAt: a.endsAt }} />
            ))}
            {profile.listed.map((l) => (
              <PieceCard key={l.address} piece={l.piece} price={l.price} currency={l.currency} seller={l.seller} />
            ))}
          </div>
        ) : (
          <p className={s.empty}>Nothing on the shelf.</p>
        ))}

      {tab === "collections" &&
        (profile.collections.length ? (
          <ul className={s.colls}>
            {profile.collections.map((c) => (
              <li key={c.address}>
                <Link href={`/collection/${c.address}`}>
                  <span>{c.name ?? "Unnamed collection"}</span>
                  <small>{c.supply} cast →</small>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className={s.empty}>Has not opened a collection.</p>
        ))}

      {tab === "activity" && <ActivityList rows={profile.activity} empty="No trades yet." />}
    </section>
  );
}
