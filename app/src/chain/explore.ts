import "server-only";

import { getCollection, getCollections, type Piece } from "./server";

type Pair = { THRU: string | null; THRUSD: string | null };

export type CollectionRow = {
  address: string;
  name: string | null;
  cover: Piece;
  /** A few items to show beside the name, listed ones first. */
  preview: Piece[];
  minted: number;
  listed: number;
  owners: number;
  sales: number;
  floor: Pair;
  volume: Pair;
  royaltyBps: number;
  authority: string | null;
};

const big = (v: string | null) => (v ? BigInt(v) : 0n);

/** Every collection with its market stats, busiest first. */
export async function getCollectionRows(): Promise<CollectionRow[]> {
  const summaries = await getCollections();
  const details = await Promise.all(summaries.map((c) => getCollection(c.address).catch(() => null)));

  const rows = summaries.map<CollectionRow>((c, i) => {
    const d = details[i];
    const items = d?.items ?? [];
    const preview = [...items].sort((a, b) => Number(Boolean(b.listing || b.auction)) - Number(Boolean(a.listing || a.auction))).slice(0, 3);
    return {
      address: c.address,
      name: d?.name ?? c.name,
      cover: c.cover,
      preview: preview.length ? preview : [c.cover],
      minted: d?.minted ?? items.length,
      listed: d?.stats.listed ?? c.listed,
      owners: d?.stats.owners ?? 0,
      sales: d?.stats.sales ?? 0,
      floor: d?.stats.floor ?? c.floor,
      volume: d?.stats.volume ?? { THRU: null, THRUSD: null },
      royaltyBps: d?.profile?.royaltyBps ?? 0,
      authority: d?.authority ?? null,
    };
  });

  return rows.sort((a, b) => {
    const v = big(b.volume.THRUSD) - big(a.volume.THRUSD);
    if (v !== 0n) return v > 0n ? 1 : -1;
    return b.sales - a.sales || b.listed - a.listed;
  });
}
