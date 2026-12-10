import "server-only";

import { looksAlike } from "@/lib/lookalike";

import { analyse, type Analytics, type Pair, type Range, type Window } from "./analytics";
import { getCollection, getCollections, getVerifiedMints, marketEvents, remembered, type CollectionDetail, type MarketRow, type Piece } from "./server";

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
  windows: Record<Range, Window> | null;
  verified: boolean;
};

/** Charts and windowed stats for one collection page. */
export async function getCollectionAnalytics(detail: CollectionDetail): Promise<Analytics> {
  const events = await marketEvents().catch(() => [] as MarketRow[]);
  return analyse(events, new Set(detail.items.map((i) => i.address)), detail.stats.floor);
}

const big = (v: string | null) => (v ? BigInt(v) : 0n);

/** Every collection with its market stats, busiest first. */
export function getCollectionRows(): Promise<CollectionRow[]> {
  return remembered("collection-rows", 10_000, buildCollectionRows);
}

async function buildCollectionRows(): Promise<CollectionRow[]> {
  const [summaries, events] = await Promise.all([getCollections(), marketEvents().catch(() => [] as MarketRow[])]);
  const details = await Promise.all(summaries.map((c) => getCollection(c.address).catch(() => null)));
  const now = Date.now();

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
      authority: d?.creator ?? null,
      windows: d ? analyse(events, new Set(items.map((i) => i.address)), d.stats.floor, now).windows : null,
      verified: d?.verified ?? false,
    };
  });

  return rows.sort((a, b) => {
    const v = big(b.volume.THRUSD) - big(a.volume.THRUSD);
    if (v !== 0n) return v > 0n ? 1 : -1;
    return b.sales - a.sales || b.listed - a.listed;
  });
}

/** Other collections whose names could pass for this one's at a glance. */
export async function similarCollections(mint: string, name: string | null): Promise<{ address: string; name: string; verified: boolean }[]> {
  if (!name) return [];
  const all = await getCollections().catch(() => []);
  const close = all.filter((c) => c.address !== mint && c.name && looksAlike(c.name, name));
  const verified = await getVerifiedMints(close.map((c) => c.address));
  return close
    .map((c) => ({ address: c.address, name: c.name!, verified: verified.has(c.address) }))
    .sort((a, b) => Number(b.verified) - Number(a.verified));
}

export type SearchIndex = {
  collections: { address: string; name: string | null; listed: number; floor: Pair; verified: boolean; cover: { address: string; meta: Piece["meta"] } }[];
  items: {
    address: string;
    name: string | null;
    id: string;
    collection: string | null;
    verified: boolean;
    meta: Piece["meta"];
    listing: { price: string; currency: string } | null;
  }[];
};

/**
 * Everything search can match, built once and shared, so a query is a filter
 * over one cached list instead of a walk through every collection.
 */
export function getSearchIndex(): Promise<SearchIndex> {
  return remembered("search-index", 30_000, async () => {
    const collections = await getCollections();
    const details = await Promise.all(collections.map((c) => getCollection(c.address).catch(() => null)));
    return {
      collections: collections.map((c) => ({
        address: c.address,
        name: c.name,
        listed: c.listed,
        floor: c.floor,
        verified: details.find((d) => d?.address === c.address)?.verified ?? false,
        cover: { address: c.cover.address, meta: c.cover.meta },
      })),
      items: details
        .flatMap((d) => d?.items ?? [])
        .map((i) => ({
          address: i.address,
          name: i.meta.name,
          id: i.id,
          collection: i.meta.collection,
          verified: i.verified,
          meta: i.meta,
          listing: i.listing ? { price: i.listing.price, currency: i.listing.currency } : null,
        })),
    };
  });
}
