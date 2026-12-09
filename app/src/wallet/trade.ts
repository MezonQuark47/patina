import type { Thru } from "@thru/sdk/client";

import { decodeAuction, decodeCollection, decodeConfig, decodeListing, type Auction, type Listing } from "@/chain/accounts";
import { fromRaw } from "@/chain/amount";
import { auctionAddress, collectionProfileAddress, listingAddress, marketConfigAddress } from "@/chain/addresses";
import { bidIx, buyIx, cancelAuctionIx, cancelIx, createAuctionIx, listIx, settleAuctionIx } from "@/chain/instructions";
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

export async function readAuction(thru: Thru, nft: string): Promise<Auction | null> {
  const bytes = await data(thru, auctionAddress(nft));
  return bytes ? decodeAuction(bytes) : null;
}

export type Vault = { address: string; usdAccount: string };

const escrowOf = (vault: Vault, currency: Currency) => (currency === "THRU" ? vault.address : vault.usdAccount);

export type AuctionTerms = { currency: Currency; reserve: bigint; stepBps: number; durationSlots: bigint; payout: string };

export async function auctionCall(thru: Thru, piece: PieceRef, terms: AuctionTerms): Promise<WalletCall> {
  const auction = auctionAddress(piece.address);
  const config = marketConfigAddress();
  const exists = (await data(thru, auction)) !== null;
  return {
    program: PROGRAM.market,
    readWrite: [auction, piece.address, piece.mint],
    readOnly: [config, PROGRAM.nft, terms.payout],
    stateUnits: exists ? 0 : 1,
    label: `Auction ${piece.name} from ${fromRaw(terms.reserve, terms.currency)} ${terms.currency}`,
    build: async (at) =>
      createAuctionIx(at, {
        currency: terms.currency,
        config,
        auction,
        nft: piece.address,
        mint: piece.mint,
        payout: terms.payout,
        reserve: terms.reserve,
        stepBps: terms.stepBps,
        durationSlots: terms.durationSlots,
        proof: exists ? undefined : await creationProof(thru, auction),
      }),
  };
}

/** The current leader's refund rides along so the program can hand it back in the same transaction. */
export async function bidCall(
  thru: Thru,
  bidder: string,
  piece: PieceRef,
  auction: Pick<Auction, "currency" | "refund">,
  amount: bigint,
  vault: Vault,
  usdAccount: string | null,
): Promise<WalletCall> {
  const usdPay = auction.currency === "THRUSD";
  const payProgram = usdPay ? PROGRAM.token : await nativePayProgram(thru, bidder);
  const payFrom = usdPay ? (usdAccount ?? "") : bidder;
  const escrow = escrowOf(vault, auction.currency);
  const prevRefund = auction.refund ?? payFrom;
  const address = auctionAddress(piece.address);
  const config = marketConfigAddress();

  return {
    program: PROGRAM.market,
    readWrite: [address, bidder, payFrom, vault.address, escrow, prevRefund],
    readOnly: [config, payProgram, PROGRAM.token],
    label: `Bid ${fromRaw(amount, auction.currency)} ${auction.currency} on ${piece.name}`,
    build: (at) =>
      bidIx(at, { config, auction: address, bidder, payFrom, payProgram, vault: vault.address, escrow, prevRefund, amount }),
  };
}

/** Anyone can close an auction once bidding is over; with no bids the piece goes home. */
export function settleCall(
  piece: PieceRef,
  auction: Pick<Auction, "currency" | "seller" | "payout" | "bidder">,
  market: TradeConfig,
  royalty: TradeRoyalty,
  vault: Vault,
): WalletCall {
  const recipient = auction.bidder ?? auction.seller;
  const treasury = auction.currency === "THRU" ? market.treasury : market.treasuryUsd;
  const royaltyTo = royaltyTarget(royalty, auction.currency, treasury);
  const escrow = escrowOf(vault, auction.currency);
  const address = auctionAddress(piece.address);
  const profile = collectionProfileAddress(piece.mint);
  const config = marketConfigAddress();

  return {
    program: PROGRAM.market,
    readWrite: [address, piece.address, piece.mint, recipient, vault.address, escrow, auction.payout, treasury, royaltyTo],
    readOnly: [config, PROGRAM.nft, PROGRAM.token, profile],
    label: auction.bidder ? `Settle the auction of ${piece.name}` : `Return ${piece.name} to its seller`,
    build: (at) =>
      settleAuctionIx(at, {
        config,
        auction: address,
        nft: piece.address,
        mint: piece.mint,
        recipient,
        vault: vault.address,
        escrow,
        payout: auction.payout,
        treasury,
        collection: profile,
        royalty: royaltyTo,
      }),
  };
}

export function cancelAuctionCall(seller: string, piece: PieceRef): WalletCall {
  const auction = auctionAddress(piece.address);
  return {
    program: PROGRAM.market,
    readWrite: [auction, piece.address, piece.mint, seller],
    readOnly: [PROGRAM.nft],
    label: `Call off the auction of ${piece.name}`,
    build: (at) => cancelAuctionIx(at, { auction, nft: piece.address, mint: piece.mint, seller }),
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
