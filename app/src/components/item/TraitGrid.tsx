import Link from "next/link";

import type { TraitStat } from "@/chain/server";
import { pairText } from "@/lib/price";
import s from "./TraitGrid.module.css";

export function TraitGrid({ traits, collection }: { traits: TraitStat[]; collection: string }) {
  if (!traits.length) return null;
  return (
    <ul className={s.grid}>
      {traits.map((t) => (
        <li key={t.type}>
          <Link href={`/collection/${collection}`} className={s.trait} data-rare={t.share <= 0.2}>
            <span className={s.type}>{t.type}</span>
            <span className={s.value}>{t.value}</span>
            <span className={s.share}>
              {Math.round(t.share * 100)}% have this
            </span>
            {t.floor && <span className={s.floor}>Floor {pairText(t.floor)}</span>}
          </Link>
        </li>
      ))}
    </ul>
  );
}
