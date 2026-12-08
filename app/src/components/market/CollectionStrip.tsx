import Link from "next/link";

import { fromRaw } from "@/chain/amount";
import type { CollectionSummary } from "@/chain/server";
import { Artwork } from "@/components/piece/Artwork";
import s from "./CollectionStrip.module.css";

function floor(c: CollectionSummary) {
  if (c.floor.THRUSD) return `${fromRaw(BigInt(c.floor.THRUSD), "THRUSD")} THRUSD`;
  if (c.floor.THRU) return `${fromRaw(BigInt(c.floor.THRU), "THRU")} THRU`;
  return "—";
}

export function CollectionStrip({ collections }: { collections: CollectionSummary[] }) {
  const shown = collections.filter((c) => c.listed > 0);
  if (!shown.length) return null;
  return (
    <section className={s.strip}>
      <p className={s.k}>Collections</p>
      <ul className={s.row}>
        {shown.map((c) => (
          <li key={c.address}>
            <Link href={`/collection/${c.address}`} className={s.card}>
              <span className={s.cover}>
                <Artwork meta={c.cover.meta} address={c.cover.address} size={200} alt="" />
              </span>
              <span className={s.text}>
                <b>{c.name ?? "Unnamed collection"}</b>
                <small>
                  {c.listed} listed · floor {floor(c)}
                </small>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
