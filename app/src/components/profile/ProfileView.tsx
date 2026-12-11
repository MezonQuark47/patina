"use client";

import Link from "next/link";
import { useState } from "react";

import type { Profile } from "@/chain/server";
import { ActivityList } from "@/components/activity/ActivityList";
import { PieceCard } from "@/components/piece/PieceCard";
import { OwnerView } from "@/components/vault/Vault";
import { useSession } from "@/wallet/useSession";
import s from "./ProfileView.module.css";

type Tab = "collected" | "listed" | "created" | "activity";

export function ProfileView({ address, profile, usdMint }: { address: string; profile: Profile; usdMint: string | null }) {
  const { address: me } = useSession();
  if (me === address) return <OwnerView address={address} usdMint={usdMint} activity={profile.activity} />;
  return <PublicView address={address} profile={profile} />;
}

function PublicView({ address, profile }: { address: string; profile: Profile }) {
  const selling = profile.auctions.filter((a) => a.seller === address);
  const listedCount = profile.listed.length + selling.length;
  const [tab, setTab] = useState<Tab>(profile.held.length || !listedCount ? "collected" : "listed");

  const tabs: [Tab, string, number][] = [
    ["collected", "Collected", profile.held.length],
    ["listed", "Listings", listedCount],
    ["created", "Created", profile.collections.length],
    ["activity", "Activity", profile.activity.length],
  ];

  return (
    <section className={s.view}>
      <div className={s.tabs} role="tablist">
        {tabs.map(([key, label, n]) => (
          <button key={key} role="tab" aria-selected={tab === key} onClick={() => setTab(key)}>
            {label} <span>{n}</span>
          </button>
        ))}
      </div>

      {tab === "collected" &&
        (profile.held.length ? (
          <div className={s.grid}>
            {profile.held.map((p) => (
              <PieceCard key={p.address} piece={p} />
            ))}
          </div>
        ) : (
          <p className={s.empty}>No items collected yet.</p>
        ))}

      {tab === "listed" &&
        (listedCount ? (
          <div className={s.grid}>
            {selling.map((a) => (
              <PieceCard key={a.address} piece={a.piece} auction={{ bid: a.bid, reserve: a.reserve, currency: a.currency, endsAt: a.endsAt }} />
            ))}
            {profile.listed.map((l) => (
              <PieceCard key={l.address} piece={l.piece} price={l.price} currency={l.currency} seller={l.seller} />
            ))}
          </div>
        ) : (
          <p className={s.empty}>No active listings.</p>
        ))}

      {tab === "created" &&
        (profile.collections.length ? (
          <ul className={s.colls}>
            {profile.collections.map((c) => (
              <li key={c.address}>
                <Link href={`/collection/${c.address}`}>
                  <b>{c.name ?? "Untitled collection"}</b>
                  <span>
                    {c.supply} items · creator earnings {c.royaltyBps / 100}%
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className={s.empty}>No collections created yet.</p>
        ))}

      {tab === "activity" && <ActivityList rows={profile.activity} empty="No activity yet." />}
    </section>
  );
}
