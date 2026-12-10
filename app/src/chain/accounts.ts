import { encodeAddress } from "@thru/sdk/helpers";

import { CURRENCY_BY_CODE, type Currency } from "./network";
import { cleanText } from "./metadata";

class Reader {
  private view: DataView;
  private at = 0;

  constructor(private bytes: Uint8Array) {
    this.view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  }

  u8() {
    return this.view.getUint8(this.at++);
  }
  u16() {
    const v = this.view.getUint16(this.at, true);
    this.at += 2;
    return v;
  }
  u64() {
    const v = this.view.getBigUint64(this.at, true);
    this.at += 8;
    return v;
  }
  key() {
    const v = encodeAddress(this.bytes.subarray(this.at, this.at + 32));
    this.at += 32;
    return v;
  }
  raw(n: number) {
    const v = this.bytes.subarray(this.at, this.at + n);
    this.at += n;
    return v;
  }
}

export const LISTING_SIZE = 196;
export const CONFIG_SIZE = 131;
export const NFT_SIZE = 337;
export const NFT_MINT_SIZE = 49;

export type Listing = {
  open: boolean;
  currency: Currency;
  nft: string;
  mint: string;
  seller: string;
  payout: string;
  price: bigint;
  listedSlot: bigint;
  lastBuyer: string;
  lastPrice: bigint;
  lastCurrency: Currency;
  sales: bigint;
};

export function decodeListing(data: Uint8Array): Listing | null {
  if (data.length !== LISTING_SIZE || data[0] !== 2) return null;
  const r = new Reader(data);
  r.u8();
  return {
    open: r.u8() === 1,
    currency: CURRENCY_BY_CODE[r.u8()] ?? "THRU",
    nft: r.key(),
    mint: r.key(),
    seller: r.key(),
    payout: r.key(),
    price: r.u64(),
    listedSlot: r.u64(),
    lastBuyer: r.key(),
    lastPrice: r.u64(),
    lastCurrency: CURRENCY_BY_CODE[r.u8()] ?? "THRU",
    sales: r.u64(),
  };
}

export type MarketConfig = {
  feeBps: number;
  admin: string;
  treasury: string;
  treasuryUsd: string;
  usdMint: string;
};

export function decodeConfig(data: Uint8Array): MarketConfig | null {
  if (data.length !== CONFIG_SIZE || data[0] !== 1) return null;
  const r = new Reader(data);
  r.u8();
  return { feeBps: r.u16(), admin: r.key(), treasury: r.key(), treasuryUsd: r.key(), usdMint: r.key() };
}

export type Nft = {
  mint: string;
  owner: string;
  id: bigint;
  flags: bigint;
  uri: string;
};

export const NFT_FLAG_OWNER_TRANSFER = 1n;
export const NFT_FLAG_OWNER_BURN = 2n;

export function decodeNft(data: Uint8Array): Nft | null {
  if (data.length !== NFT_SIZE || data[0] !== 2) return null;
  const r = new Reader(data);
  r.u8();
  const mint = r.key();
  const owner = r.key();
  const id = r.u64();
  const flags = r.u64();
  const uriBytes = r.raw(256);
  const end = uriBytes.indexOf(0);
  const uri = new TextDecoder().decode(end === -1 ? uriBytes : uriBytes.subarray(0, end));
  return { mint, owner, id, flags, uri };
}

export type NftMint = {
  authority: string;
  supply: bigint;
  nextId: bigint;
};

export function decodeNftMint(data: Uint8Array): NftMint | null {
  if (data.length !== NFT_MINT_SIZE || data[0] !== 1) return null;
  const r = new Reader(data);
  r.u8();
  return { authority: r.key(), supply: r.u64(), nextId: r.u64() };
}

export const canOwnerTransfer = (nft: Nft) => (nft.flags & NFT_FLAG_OWNER_TRANSFER) !== 0n;

export const COLLECTION_SIZE = 147;
export const OFFER_SIZE = 123;
export const VAULT_SIZE = 33;

export type CollectionProfile = {
  royaltyBps: number;
  mint: string;
  creator: string;
  creatorUsd: string;
  name: string | null;
};

export function decodeCollection(data: Uint8Array): CollectionProfile | null {
  if (data.length !== COLLECTION_SIZE || data[0] !== 3) return null;
  const r = new Reader(data);
  r.u8();
  const royaltyBps = r.u16();
  const mint = r.key();
  const creator = r.key();
  const creatorUsd = r.key();
  const raw = r.raw(48);
  const end = raw.indexOf(0);
  const name = cleanText(new TextDecoder().decode(end === -1 ? raw : raw.subarray(0, end)), 48);
  return { royaltyBps, mint, creator, creatorUsd, name };
}

export type Offer = {
  open: boolean;
  currency: Currency;
  nft: string;
  mint: string;
  buyer: string;
  price: bigint;
  createdSlot: bigint;
  expirySlot: bigint;
};

export function decodeOffer(data: Uint8Array): Offer | null {
  if (data.length !== OFFER_SIZE || data[0] !== 4) return null;
  const r = new Reader(data);
  r.u8();
  return {
    open: r.u8() === 1,
    currency: CURRENCY_BY_CODE[r.u8()] ?? "THRU",
    nft: r.key(),
    mint: r.key(),
    buyer: r.key(),
    price: r.u64(),
    createdSlot: r.u64(),
    expirySlot: r.u64(),
  };
}

export const AUCTION_SIZE = 237;

export type Auction = {
  open: boolean;
  currency: Currency;
  stepBps: number;
  nft: string;
  mint: string;
  seller: string;
  payout: string;
  reserve: bigint;
  startSlot: bigint;
  endSlot: bigint;
  /** Empty until the first bid lands. */
  bidder: string | null;
  refund: string | null;
  bid: bigint;
  bids: bigint;
};

const EMPTY_KEY = encodeAddress(new Uint8Array(32));

export function decodeAuction(data: Uint8Array): Auction | null {
  if (data.length !== AUCTION_SIZE || data[0] !== 6) return null;
  const r = new Reader(data);
  r.u8();
  const open = r.u8() === 1;
  const currency = CURRENCY_BY_CODE[r.u8()] ?? "THRU";
  const stepBps = r.u16();
  const nft = r.key();
  const mint = r.key();
  const seller = r.key();
  const payout = r.key();
  const reserve = r.u64();
  const startSlot = r.u64();
  const endSlot = r.u64();
  const bidder = r.key();
  const refund = r.key();
  const bid = r.u64();
  const bids = r.u64();
  return {
    open,
    currency,
    stepBps,
    nft,
    mint,
    seller,
    payout,
    reserve,
    startSlot,
    endSlot,
    bidder: bid > 0n && bidder !== EMPTY_KEY ? bidder : null,
    refund: bid > 0n && refund !== EMPTY_KEY ? refund : null,
    bid,
    bids,
  };
}

/** The least the next bid may be: the reserve, then the leading bid plus its step (at least one raw unit). */
export function nextBid(a: Pick<Auction, "bid" | "reserve" | "stepBps">): bigint {
  if (a.bid === 0n) return a.reserve;
  const b = BigInt(a.stepBps);
  const step = (a.bid / 10_000n) * b + ((a.bid % 10_000n) * b) / 10_000n;
  return a.bid + (step > 0n ? step : 1n);
}

export const CLAIM_SIZE = 41;

export function decodeClaim(data: Uint8Array): { owner: string; amount: bigint } | null {
  if (data.length !== CLAIM_SIZE || data[0] !== 7) return null;
  const r = new Reader(data);
  r.u8();
  return { owner: r.key(), amount: r.u64() };
}

export function decodeVault(data: Uint8Array): { usdAccount: string } | null {
  if (data.length !== VAULT_SIZE || data[0] !== 5) return null;
  const r = new Reader(data);
  r.u8();
  return { usdAccount: r.key() };
}
