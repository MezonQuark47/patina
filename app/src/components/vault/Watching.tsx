"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import type { Piece } from "@/chain/server";
import { PieceCard } from "@/components/piece/PieceCard";
import { useWatchlist } from "@/wallet/useWatchlist";
import s from "./Vault.module.css";

export function Watching() {
  const { list } = useWatchlist();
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

  if (!key) {
    return (
      <div className={s.empty}>
        <p>You are not watching anything. Tap Watch on a piece to keep it here.</p>
        <Link href="/market">Browse the market →</Link>
      </div>
    );
  }
  if (loaded?.key !== key) return <p className={s.muted}>Fetching the pieces you watch…</p>;

  return (
    <div className={s.grid}>
      {loaded.pieces.map((p) => (
        <PieceCard key={p.address} piece={p} />
      ))}
    </div>
  );
}
