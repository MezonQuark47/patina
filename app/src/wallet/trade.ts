import type { Thru } from "@thru/sdk/client";

import { decodeCollection, decodeConfig, decodeListing, type Listing } from "@/chain/accounts";
import { fromRaw } from "@/chain/amount";
import { collectionProfileAddress, listingAddress, marketConfigAddress } from "@/chain/addresses";
import { buyIx, cancelIx, listIx } from "@/chain/instructions";
import { PROGRAM, type Currency } from "@/chain/network";
import type { WalletCall } from "./submit";

export type TradeConfig = { feeBps: number; treasury: string; treasuryUsd: string; usdMint: string };
export type TradeRoyalty = { bps: number; creator: string; creatorUsd: string } | null;
export type PieceRef = { address: string; mint: string; name: string };

/** Where a sale's royalty goes; any account works when the collection has none. */
export const royaltyTarget = (royalty: TradeRoyalty, currency: Currency, fallback: string) =>
  royalty && royalty.bps ? (currency === "THRU" ? royalty.creator : royalty.creatorUsd) : fallback;

/**
 * Proof that an account does not exist yet. The network only accepts it for a
 * few seconds, so calls fetch it inside `build`, right before signing.
 */
export async function creationProof(thru: Thru, address: string) {
  return (await thru.proofs.generate({ address, proofType: 1 })).proof;
}

/** THRU leaves a wallet through whichever program owns it. */
export async function nativePayProgram(thru: Thru, owner: string) {
  const acc = await thru.accounts.get(owner);
  return acc.meta?.owner?.toThruFmt() === PROGRAM.eoa ? PROGRAM.eoa : PROGRAM.wallet;
}

async function data(thru: Thru, address: string) {
  try {
    return (await thru.accounts.get(address)).data?.data ?? null;
  } catch {
    return null;
  }
}

export async function readConfig(thru: Thru): Promise<TradeConfig | null> {
  const bytes = await data(thru, marketConfigAddress());
  const c = bytes && decodeConfig(bytes);
  return c ? { feeBps: c.feeBps, treasury: c.treasury, treasuryUsd: c.treasuryUsd, usdMint: c.usdMint } : null;
}

export async function readListing(thru: Thru, nft: string): Promise<Listing | null> {
  const bytes = await data(thru, listingAddress(nft));
  return bytes ? decodeListing(bytes) : null;
}

export async function readRoyalty(thru: Thru, mint: string): Promise<TradeRoyalty> {
  const bytes = await data(thru, collectionProfileAddress(mint));
  const p = bytes && decodeCollection(bytes);
  return p ? { bps: p.royaltyBps, creator: p.creator, creatorUsd: p.creatorUsd } : null;
}

export async function buyCall(
  thru: Thru,
  buyer: string,
  piece: PieceRef,
  listing: { payout: string; price: bigint; currency: Currency },
  market: TradeConfig,
  royalty: TradeRoyalty,
  usdAccount: string | null,
): Promise<WalletCall> {
  const usdPay = listing.currency === "THRUSD";
  const payProgram = usdPay ? PROGRAM.token : await nativePayProgram(thru, buyer);
  const payFrom = usdPay ? (usdAccount ?? "") : buyer;
  const treasury = usdPay ? market.treasuryUsd : market.treasury;
  const royaltyTo = royaltyTarget(royalty, listing.currency, treasury);
  const escrow = listingAddress(piece.address);
  const profile = collectionProfileAddress(piece.mint);
  const config = marketConfigAddress();

  return {
    program: PROGRAM.market,
    readWrite: [escrow, piece.address, piece.mint, buyer, payFrom, listing.payout, treasury, royaltyTo],
    readOnly: [config, PROGRAM.nft, payProgram, profile],
    label: `Buy ${piece.name} for ${fromRaw(listing.price, listing.currency)} ${listing.currency}`,
    build: (at) =>
      buyIx(at, {
        currency: listing.currency,
        config,
        listing: escrow,
        nft: piece.address,
        mint: piece.mint,
        buyer,
        payFrom,
        payout: listing.payout,
        treasury,
        payProgram,
        collection: profile,
        royalty: royaltyTo,
        price: listing.price,
      }),
  };
}

export async function listCall(thru: Thru, piece: PieceRef, price: bigint, currency: Currency, payout: string): Promise<WalletCall> {
  const listing = listingAddress(piece.address);
  const config = marketConfigAddress();
  const exists = (await data(thru, listing)) !== null;
  return {
    program: PROGRAM.market,
    readWrite: [listing, piece.address, piece.mint],
    readOnly: [config, PROGRAM.nft, payout],
    stateUnits: exists ? 0 : 1,
    label: `List ${piece.name} for ${fromRaw(price, currency)} ${currency}`,
    build: async (at) =>
      listIx(at, {
        currency,
        config,
        listing,
        nft: piece.address,
        mint: piece.mint,
        payout,
        price,
        proof: exists ? undefined : await creationProof(thru, listing),
      }),
  };
}

export function withdrawCall(seller: string, piece: PieceRef): WalletCall {
  const listing = listingAddress(piece.address);
  return {
    program: PROGRAM.market,
    readWrite: [listing, piece.address, piece.mint, seller],
    readOnly: [PROGRAM.nft],
    label: `Withdraw ${piece.name}`,
    build: (at) => cancelIx(at, { listing, nft: piece.address, mint: piece.mint, seller }),
  };
}
