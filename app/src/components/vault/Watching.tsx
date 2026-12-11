"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { fromRaw } from "@/chain/amount";
import type { Piece } from "@/chain/server";
import { PieceCard } from "@/components/piece/PieceCard";
import { useFollowed } from "@/wallet/useFollowed";
import { useWatchlist } from "@/wallet/useWatchlist";
import s from "./Vault.module.css";

/**
 * Everything you keep an eye on, in one place: the collections you follow
 * (with their price alerts) and the items you watch. Both stay in this browser.
 */
export function Watching() {
  const { list } = useWatchlist();
  const { list: followed, unfollow } = useFollowed();
  const key = list.slice(0, 24).join(",");
  const [loaded, setLoaded] = useState<{ key: string; pieces: Piece[] } | null>(null);

  useEffect(() => {
    if (!key) return;
    let live = true;
    fetch(`/api/pieces?ids=${key}`)
      .then((res) => (res.ok ? res.json() : []))
      .then((pieces: Piece[]) => live && setLoaded({ key, pieces }))
      .catch(() => live && setLoaded({ key, pieces: [] }));
    return () => {
      live = false;
    };
  }, [key]);

  if (!key && !followed.length) {
    return (
      <div className={s.empty}>
        <p>Nothing here yet. Follow a collection or watch an item to keep track of it.</p>
        <Link href="/collections">Browse collections</Link>
      </div>
    );
  }

  return (
    <div className={s.watching}>
      {followed.length > 0 && (
        <section className={s.part}>
          <h3 className={s.partHead}>
            Collections you follow <span>{followed.length}</span>
          </h3>
          <ul className={s.follows}>
            {followed.map((f) => (
              <li key={f.mint}>
                <Link href={`/collection/${f.mint}`} className={s.collName}>
                  {f.name}
                </Link>
                <span className={s.muted}>
                  {f.alert ? `Alert at or under ${fromRaw(BigInt(f.alert.price), f.alert.currency)} ${f.alert.currency}` : "Every new listing"}
                </span>
                <button className={s.small} onClick={() => unfollow(f.mint)}>
                  Unfollow
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {key && (
        <section className={s.part}>
          <h3 className={s.partHead}>
            Items you watch <span>{list.length}</span>
          </h3>
          {loaded?.key !== key ? (
            <p className={s.muted}>Loading your watchlist…</p>
          ) : (
            <div className={s.grid}>
              {loaded.pieces.map((p) => (
                <PieceCard key={p.address} piece={p} />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
