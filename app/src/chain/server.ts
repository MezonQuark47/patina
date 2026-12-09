import "server-only";

import { Filter, FilterParamValue, PageRequest, isThruRateLimitError } from "@thru/sdk";
import { createThruClient } from "@thru/sdk/client";
import { encodeAddress, encodeSignature } from "@thru/sdk/helpers";

import {
  COLLECTION_SIZE,
  CONFIG_SIZE,
  LISTING_SIZE,
  NFT_MINT_SIZE,
  NFT_SIZE,
  OFFER_SIZE,
  decodeCollection,
  decodeConfig,
  decodeListing,
  decodeNft,
  decodeNftMint,
  decodeOffer,
  decodeVault,
  type CollectionProfile,
  type Listing,
  type MarketConfig,
} from "./accounts";
import { collectionProfileAddress, listingAddress, marketConfigAddress, nftAddress, vaultAddress } from "./addresses";
import { resolveMeta, type PieceMeta } from "./metadata";
import { rarityScore, tally, traitsOf, type Trait, type TraitTable } from "./traits";
import { CURRENCY_BY_CODE, PROGRAM, RPC_URL, type Currency } from "./network";

const thru = createThruClient({ baseUrl: RPC_URL, apiKey: process.env.THRU_API_KEY });

const memo = new Map<string, { at: number; value: Promise<unknown> }>();

function cached<T>(key: string, ttlMs: number, load: () => Promise<T>): Promise<T> {
  const hit = memo.get(key);
  if (hit && Date.now() - hit.at < ttlMs) return hit.value as Promise<T>;
  const value = load().catch((err) => {
    memo.delete(key);
    throw err;
  });
  memo.set(key, { at: Date.now(), value });
  return value;
}

async function retry<T>(fn: () => Promise<T>): Promise<T> {
  for (let i = 0; ; i++) {
    try {
      return await fn();
    } catch (err) {
      if (!isThruRateLimitError(err) || i >= 5) throw err;
      await new Promise((r) => setTimeout(r, (err.retryAfterSeconds ?? 1) * 1000 + i * 200));
    }
  }
}

async function pool<T, R>(items: T[], limit: number, fn: (item: T) => Promise<R>): Promise<R[]> {
  const out = new Array<R>(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, async () => {
      while (next < items.length) {
        const i = next++;
        out[i] = await fn(items[i]);
      }
    }),
  );
  return out;
}

type Raw = { owner: string | null; data: Uint8Array; balance: bigint };

async function raw(address: string): Promise<Raw | null> {
  try {
    const acc = await retry(() => thru.accounts.get(address));
    return { owner: acc.meta?.owner?.toThruFmt() ?? null, data: acc.data?.data ?? new Uint8Array(), balance: acc.meta?.balance ?? 0n };
  } catch (err) {
    if (/not.found/i.test(String(err))) return null;
    throw err;
  }
}

async function addressesOwnedBy(program: string, size: number, max = 1000): Promise<string[]> {
  const filter = new Filter({
    expression: `account.meta.owner.value == params.owner_bytes && account.meta.data_size == uint(${size})`,
    params: { owner_bytes: FilterParamValue.pubkey(program) },
  });
  const out: string[] = [];
  let pageToken: string | undefined;
  do {
    const res = await retry(() => thru.accounts.list({ filter, page: new PageRequest({ pageSize: 200, pageToken }) }));
    out.push(...res.accounts.map((a) => a.address.toThruFmt()));
    pageToken = res.page?.nextPageToken || undefined;
  } while (pageToken && out.length < max);
  return out;
}

export type Piece = {
  address: string;
  mint: string;
  id: string;
  owner: string;
  uri: string;
  meta: PieceMeta;
  traits: Trait[];
  transferable: boolean;
};

export type ListingView = Omit<Listing, "price" | "lastPrice" | "listedSlot" | "sales"> & {
  address: string;
  price: string;
  lastPrice: string;
  listedSlot: string;
  sales: string;
  piece: Piece;
};

async function loadPiece(address: string, known?: Raw | null): Promise<Piece | null> {
  const acc = known === undefined ? await raw(address) : known;
  if (!acc || acc.owner !== PROGRAM.nft || acc.data.length !== NFT_SIZE) return null;
  const nft = decodeNft(acc.data);
  if (!nft) return null;
  const meta = await resolveMeta(nft.uri);
  return {
    address,
    mint: nft.mint,
    id: nft.id.toString(),
    owner: nft.owner,
    uri: nft.uri,
    meta,
    traits: traitsOf(meta, address),
    transferable: (nft.flags & 1n) !== 0n,
  };
}

const piece = (address: string) => cached(`piece:${address}`, 5_000, () => loadPiece(address));

function viewOf(address: string, l: Listing, p: Piece): ListingView {
  return {
    ...l,
    address,
    price: l.price.toString(),
    lastPrice: l.lastPrice.toString(),
    listedSlot: l.listedSlot.toString(),
    sales: l.sales.toString(),
    piece: p,
  };
}

export function getConfig(): Promise<MarketConfig | null> {
  return cached("config", 30_000, async () => {
    const acc = await raw(marketConfigAddress());
    return acc && acc.owner === PROGRAM.market && acc.data.length === CONFIG_SIZE ? decodeConfig(acc.data) : null;
  });
}

async function allListings(): Promise<ListingView[]> {
  return cached("listings", 6_000, async () => {
    const addresses = await addressesOwnedBy(PROGRAM.market, LISTING_SIZE);
    const rows = await pool(addresses, 8, async (address) => {
      const acc = await raw(address);
      const l = acc && decodeListing(acc.data);
      if (!l) return null;
      const p = await piece(l.nft);
      return p ? viewOf(address, l, p) : null;
    });
    return rows.filter((r): r is ListingView => r !== null);
  });
}

export async function getOpenListings(): Promise<ListingView[]> {
  const all = await allListings();
  return all.filter((l) => l.open).sort((a, b) => Number(BigInt(b.listedSlot) - BigInt(a.listedSlot)));
}

export async function getRecentSales(limit = 12): Promise<ListingView[]> {
  const all = await allListings();
  return all.filter((l) => BigInt(l.sales) > 0n).slice(0, limit);
}

export type Mark = {
  signature: string;
  slot: string;
  at: number | null;
  kind: "minted" | "listed" | "repriced" | "withdrawn" | "sold" | "offered" | "unoffered" | "moved";
  actor: string | null;
  price: string | null;
  currency: Currency | null;
};

const EVENT_KIND: Record<number, Mark["kind"]> = {
  1: "listed",
  2: "repriced",
  3: "withdrawn",
  4: "sold",
  5: "offered",
  6: "unoffered",
};

type MarketEvent = { kind: Mark["kind"]; currency: Currency | null; nft: string; actor: string; price: string };

function decodeEvent(p: Uint8Array): MarketEvent | null {
  if (p.length !== 74 || !EVENT_KIND[p[0]]) return null;
  return {
    kind: EVENT_KIND[p[0]],
    currency: CURRENCY_BY_CODE[p[1]] ?? null,
    nft: encodeAddress(p.subarray(2, 34)),
    actor: encodeAddress(p.subarray(34, 66)),
    price: new DataView(p.buffer, p.byteOffset, p.byteLength).getBigUint64(66, true).toString(),
  };
}

type Clock = { slot: number; ms: number; msPerSlot: number };

/**
 * Blocks carry no production time, but every account remembers the timestamp
 * of the slot that last wrote it. The market config gives one fixed point,
 * the current height another; slots in between are interpolated.
 */
function clock(): Promise<Clock | null> {
  return cached("clock", 30_000, async () => {
    const [acc, height] = await Promise.all([
      retry(() => thru.accounts.get(marketConfigAddress())).catch(() => null),
      retry(() => thru.blocks.getBlockHeight()).catch(() => null),
    ]);
    const ctx = acc?.versionContext;
    if (!ctx?.slot || !ctx.blockTimestampNs || !height) return null;
    const slot = Number(ctx.slot);
    const ms = Number(ctx.blockTimestampNs / 1_000_000n);
    const now = Date.now();
    const span = Number(height.finalized) - slot;
    return { slot, ms, msPerSlot: span > 0 ? (now - ms) / span : 150 };
  });
}

const timeOf = (c: Clock | null, slot: string | bigint | undefined) =>
  c && slot !== undefined && slot !== "" ? Math.round(c.ms + (Number(slot) - c.slot) * c.msPerSlot) : null;

const historyOf = (address: string) =>
  retry(() => thru.transactions.listForAccount(address, { page: new PageRequest({ pageSize: 25 }) }))
    .then((l) => l.transactions)
    .catch(() => []);

/** Reprices only touch the listing account, so its history is merged in with the piece's own. */
async function provenance(nft: string): Promise<Mark[]> {
  const [own, listing, c] = await Promise.all([historyOf(nft), historyOf(listingAddress(nft)), clock()]);

  const seen = new Set<string>();
  const marks: Mark[] = [];
  for (const tx of [...own, ...listing]) {
    const signature = tx.getSignature()?.toThruFmt() ?? "";
    const result = tx.executionResult;
    if (seen.has(signature) || (result && (result.vmError !== 0 || result.userErrorCode !== 0n))) continue;
    seen.add(signature);
    const slot = String(tx.slot ?? "");
    const at = timeOf(c, tx.slot);
    const events = (tx.executionResult?.events ?? []).map((e) => decodeEvent(e.payload)).filter((e) => e !== null);
    if (events.length) {
      for (const e of events) marks.push({ signature, slot, at, kind: e.kind, currency: e.currency, actor: e.actor, price: e.price });
    } else {
      marks.push({ signature, slot, at, kind: "moved", actor: tx.feePayer.toThruFmt(), price: null, currency: null });
    }
  }
  marks.sort((a, b) => Number(BigInt(a.slot || "0") - BigInt(b.slot || "0")));
  if (marks.length && marks[0].kind === "moved") marks[0] = { ...marks[0], kind: "minted" };
  return marks;
}

export type TraitStat = Trait & { count: number; share: number };

export type PieceDetail = {
  piece: Piece;
  listing: ListingView | null;
  collection: { address: string; authority: string; supply: string; nextId: string; name: string | null } | null;
  marks: Mark[];
  rank: { position: number; of: number } | null;
  traits: TraitStat[];
  related: CollectionItem[];
  offers: OfferView[];
  profile: CollectionProfile | null;
};

export function getPiece(address: string): Promise<PieceDetail | null> {
  return cached(`detail:${address}`, 4_000, async () => {
    const p = await loadPiece(address);
    if (!p) return null;
    const [listingAcc, marks, coll, offers] = await Promise.all([
      raw(listingAddress(address)),
      provenance(address),
      getCollection(p.mint).catch(() => null),
      getOffers().catch(() => [] as OfferView[]),
    ]);
    const l = listingAcc?.owner === PROGRAM.market ? decodeListing(listingAcc.data) : null;
    const total = coll?.items.length ?? 0;
    const self = coll?.items.find((i) => i.address === address);

    const related = (coll?.items ?? [])
      .filter((i) => i.address !== address)
      .sort((a, b) => Number(Boolean(b.listing)) - Number(Boolean(a.listing)) || Math.abs(Number(a.id) - Number(p.id)) - Math.abs(Number(b.id) - Number(p.id)))
      .slice(0, 6);

    return {
      piece: p,
      listing: l ? viewOf(listingAddress(address), l, p) : null,
      collection: coll
        ? { address: p.mint, authority: coll.authority, supply: String(coll.minted), nextId: String(total), name: coll.name }
        : null,
      marks,
      rank: self && total > 1 ? { position: self.rank, of: total } : null,
      traits: p.traits.map((tr) => {
        const count = coll?.traits[tr.type]?.[tr.value] ?? 1;
        return { ...tr, count, share: total ? count / total : 1 };
      }),
      related,
      offers: offers.filter((o) => o.nft === address).sort((a, b) => Number(BigInt(b.price) - BigInt(a.price))),
      profile: coll?.profile ?? null,
    };
  });
}

export async function getPiecesByAddress(addresses: string[]): Promise<Piece[]> {
  const rows = await pool(addresses.slice(0, 24), 8, (a) => piece(a));
  return rows.filter((p): p is Piece => p !== null);
}

export async function getCollectionPieces(mint: string, max = 240): Promise<Piece[]> {
  return cached(`collection:${mint}`, 8_000, async () => {
    const acc = await raw(mint);
    const m = acc && decodeNftMint(acc.data);
    if (!m) return [];
    const ids = Array.from({ length: Math.min(Number(m.nextId), max) }, (_, i) => BigInt(i));
    const pieces = await pool(ids, 8, (id) => piece(nftAddress(mint, id)));
    return pieces.filter((p): p is Piece => p !== null);
  });
}

export type HeldCollection = {
  address: string;
  supply: string;
  nextId: string;
  name: string | null;
  royaltyBps: number;
  hasProfile: boolean;
};

export type OfferWithPiece = OfferView & { piece: Piece | null };

export type Holdings = {
  held: Piece[];
  listed: ListingView[];
  collections: HeldCollection[];
  offersMade: OfferWithPiece[];
  offersReceived: OfferWithPiece[];
};

/**
 * There is no owner index for NFT accounts, so walk the wallet's own history:
 * every NFT it minted, bought or received shows up there as a writable account.
 */
export function getHoldings(owner: string): Promise<Holdings> {
  return cached(`holdings:${owner}`, 5_000, async () => {
    const list = await retry(() =>
      thru.transactions.listForAccount(owner, { page: new PageRequest({ pageSize: 100 }) }),
    ).catch(() => null);

    const touched = new Set<string>();
    for (const tx of list?.transactions ?? []) {
      for (const k of tx.readWriteAccounts ?? []) touched.add(k.toThruFmt());
    }
    touched.delete(owner);

    const accounts = await pool([...touched], 8, async (address) => ({ address, acc: await raw(address) }));
    const held: Piece[] = [];
    const collections: Holdings["collections"] = [];

    for (const { address, acc } of accounts) {
      if (!acc || acc.owner !== PROGRAM.nft) continue;
      if (acc.data.length === NFT_SIZE) {
        const p = await loadPiece(address, acc);
        if (p && p.owner === owner) held.push(p);
      } else if (acc.data.length === NFT_MINT_SIZE) {
        const m = decodeNftMint(acc.data);
        if (m && m.authority === owner) {
          const [first, profile] = await Promise.all([
            m.nextId > 0n ? piece(nftAddress(address, 0n)) : null,
            getCollectionProfile(address),
          ]);
          collections.push({
            address,
            supply: m.supply.toString(),
            nextId: m.nextId.toString(),
            name: profile?.name ?? first?.meta.collection ?? null,
            royaltyBps: profile?.royaltyBps ?? 0,
            hasProfile: Boolean(profile),
          });
        }
      }
    }

    const [listed, offers] = await Promise.all([
      getOpenListings().then((rows) => rows.filter((l) => l.seller === owner)),
      getOffers().catch(() => [] as OfferView[]),
    ]);
    held.sort((a, b) => a.mint.localeCompare(b.mint) || Number(BigInt(a.id) - BigInt(b.id)));

    const mine = new Set([...held.map((p) => p.address), ...listed.map((l) => l.nft)]);
    const withPiece = (o: OfferView) => piece(o.nft).then((p) => ({ ...o, piece: p }));
    const [offersMade, offersReceived] = await Promise.all([
      Promise.all(offers.filter((o) => o.buyer === owner).map(withPiece)),
      Promise.all(offers.filter((o) => mine.has(o.nft) && o.buyer !== owner).map(withPiece)),
    ]);
    return { held, listed, collections, offersMade, offersReceived };
  });
}

export function forget(...keys: string[]) {
  for (const k of keys) memo.delete(k);
  memo.delete("listings");
  memo.delete("activity");
}


export function getHeight(): Promise<string | null> {
  return cached("height", 4_000, async () => {
    const h = await retry(() => thru.blocks.getBlockHeight()).catch(() => null);
    return h ? h.finalized.toString() : null;
  });
}

export type ActivityRow = MarketEvent & {
  signature: string;
  slot: string;
  at: number | null;
  piece: Piece | null;
};

/**
 * The market program's own events are the feed. The event index filters by
 * program and payload size on the node, and stamps each event with its block
 * time, so one request covers the whole ledger.
 */
export function getActivity(): Promise<ActivityRow[]> {
  return cached("activity", 8_000, async () => {
    const filter = new Filter({
      expression: "event.program.value == params.address && event.payload_size == uint(74)",
      params: { address: FilterParamValue.pubkey(PROGRAM.market) },
    });
    const list = await retry(() => thru.events.list({ filter, page: new PageRequest({ pageSize: 100 }) }));

    const rows: Omit<ActivityRow, "piece">[] = [];
    for (const ev of list.events) {
      const e = ev.payload ? decodeEvent(ev.payload) : null;
      if (!e) continue;
      rows.push({
        ...e,
        signature: ev.transactionSignature ? encodeSignature(ev.transactionSignature) : "",
        slot: String(ev.slot ?? ""),
        at: ev.blockTimestampNs ? Number(ev.blockTimestampNs / 1_000_000n) : null,
      });
    }

    const pieces = new Map<string, Piece | null>();
    await pool([...new Set(rows.map((r) => r.nft))], 8, async (nft) => pieces.set(nft, await piece(nft)));
    return rows.map((r) => ({ ...r, piece: pieces.get(r.nft) ?? null }));
  });
}

type Pair = { THRU: string | null; THRUSD: string | null };

const minOf = (values: bigint[]) => (values.length ? values.reduce((a, b) => (b < a ? b : a)).toString() : null);
const sumOf = (values: bigint[]) => values.reduce((a, b) => a + b, 0n).toString();

export type CollectionItem = Piece & {
  listing: { address: string; price: string; currency: Currency; seller: string } | null;
  holder: string;
  rank: number;
};

export type CollectionDetail = {
  address: string;
  name: string | null;
  profile: CollectionProfile | null;
  authority: string;
  minted: number;
  items: CollectionItem[];
  traits: TraitTable;
  stats: { listed: number; owners: number; sales: number; floor: Pair; volume: Pair };
};

export function getCollection(mint: string): Promise<CollectionDetail | null> {
  return cached(`collection-detail:${mint}`, 8_000, async () => {
    const acc = await raw(mint);
    const m = acc && acc.owner === PROGRAM.nft ? decodeNftMint(acc.data) : null;
    if (!m) return null;

    const [pieces, listings, activity, profile] = await Promise.all([
      getCollectionPieces(mint),
      allListings(),
      getActivity().catch(() => [] as ActivityRow[]),
      getCollectionProfile(mint),
    ]);

    const open = new Map(listings.filter((l) => l.open && l.mint === mint).map((l) => [l.nft, l]));
    const table = tally(pieces.map((p) => p.traits));

    const scored = pieces.map((p) => ({ p, score: rarityScore(p.traits, table, pieces.length) }));
    const ranks = new Map([...scored].sort((a, b) => b.score - a.score).map((x, i) => [x.p.address, i + 1]));

    const items: CollectionItem[] = pieces.map((p) => {
      const l = open.get(p.address);
      return {
        ...p,
        listing: l ? { address: l.address, price: l.price, currency: l.currency, seller: l.seller } : null,
        holder: l ? l.seller : p.owner,
        rank: ranks.get(p.address) ?? pieces.length,
      };
    });

    const sold = activity.filter((a) => a.kind === "sold" && a.piece?.mint === mint);
    const openRows = [...open.values()];
    const floorIn = (c: Currency) => minOf(openRows.filter((l) => l.currency === c).map((l) => BigInt(l.price)));
    const volumeIn = (c: Currency) => sumOf(sold.filter((a) => a.currency === c).map((a) => BigInt(a.price)));

    return {
      address: mint,
      name: profile?.name ?? pieces.find((p) => p.meta.collection)?.meta.collection ?? null,
      profile,
      authority: m.authority,
      minted: Number(m.supply),
      items,
      traits: table,
      stats: {
        listed: open.size,
        owners: new Set(items.map((i) => i.holder)).size,
        sales: sold.length,
        floor: { THRU: floorIn("THRU"), THRUSD: floorIn("THRUSD") },
        volume: { THRU: volumeIn("THRU"), THRUSD: volumeIn("THRUSD") },
      },
    };
  });
}

export type CollectionSummary = {
  address: string;
  name: string | null;
  listed: number;
  floor: Pair;
  cover: Piece;
};

export function getCollections(): Promise<CollectionSummary[]> {
  return cached("collections", 10_000, async () => {
    const listings = await allListings();
    const byMint = new Map<string, ListingView[]>();
    for (const l of listings) byMint.set(l.mint, [...(byMint.get(l.mint) ?? []), l]);

    return [...byMint.entries()]
      .map(([address, rows]) => {
        const open = rows.filter((r) => r.open);
        const floorIn = (c: Currency) => minOf(open.filter((r) => r.currency === c).map((r) => BigInt(r.price)));
        return {
          address,
          name: rows.find((r) => r.piece.meta.collection)?.piece.meta.collection ?? null,
          listed: open.length,
          floor: { THRU: floorIn("THRU"), THRUSD: floorIn("THRUSD") },
          cover: (open[0] ?? rows[0]).piece,
        };
      })
      .sort((a, b) => b.listed - a.listed);
  });
}

export type Profile = Holdings & { activity: ActivityRow[] };

export async function getProfile(address: string): Promise<Profile> {
  const [holdings, activity] = await Promise.all([getHoldings(address), getActivity().catch(() => [] as ActivityRow[])]);
  const mine = new Set([...holdings.held.map((p) => p.address), ...holdings.listed.map((l) => l.nft)]);
  return {
    ...holdings,
    activity: activity.filter((a) => a.actor === address || mine.has(a.nft)).slice(0, 60),
  };
}

export function getCollectionProfile(mint: string): Promise<CollectionProfile | null> {
  return cached(`profile:${mint}`, 15_000, async () => {
    const acc = await raw(collectionProfileAddress(mint));
    return acc && acc.owner === PROGRAM.market && acc.data.length === COLLECTION_SIZE ? decodeCollection(acc.data) : null;
  });
}

export type OfferView = {
  address: string;
  nft: string;
  mint: string;
  buyer: string;
  price: string;
  currency: Currency;
  createdSlot: string;
  expirySlot: string;
  expiresAt: number | null;
};

/** Open offers across the market. Offers are few, so a full scan stays cheap. */
export function getOffers(): Promise<OfferView[]> {
  return cached("offers", 6_000, async () => {
    const [addresses, c, height] = await Promise.all([
      addressesOwnedBy(PROGRAM.market, OFFER_SIZE),
      clock(),
      getHeight(),
    ]);
    const rows = await pool(addresses, 8, async (address) => {
      const acc = await raw(address);
      const o = acc && decodeOffer(acc.data);
      if (!o || !o.open) return null;
      if (o.expirySlot && height && o.expirySlot < BigInt(height)) return null;
      return {
        address,
        nft: o.nft,
        mint: o.mint,
        buyer: o.buyer,
        price: o.price.toString(),
        currency: o.currency,
        createdSlot: o.createdSlot.toString(),
        expirySlot: o.expirySlot.toString(),
        expiresAt: o.expirySlot ? timeOf(c, o.expirySlot) : null,
      };
    });
    return rows.filter((r): r is OfferView => r !== null);
  });
}

export function getVault(): Promise<{ address: string; usdAccount: string } | null> {
  return cached("vault", 60_000, async () => {
    const address = vaultAddress();
    const acc = await raw(address);
    const v = acc && acc.owner === PROGRAM.market ? decodeVault(acc.data) : null;
    return v ? { address, usdAccount: v.usdAccount } : null;
  });
}

/** Current height and the observed pace, so the browser can turn "3 days" into a slot. */
export async function getChainClock(): Promise<{ height: string; msPerSlot: number } | null> {
  const [height, c] = await Promise.all([getHeight(), clock()]);
  return height && c ? { height, msPerSlot: c.msPerSlot } : null;
}
