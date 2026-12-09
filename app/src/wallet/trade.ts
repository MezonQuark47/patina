import { createInitializeAccountInstruction, deriveTokenAccountAddress, parseTokenAccountData } from "@thru/programs/token";
import type { Thru } from "@thru/sdk/client";
import { decodeAddress, encodeAddress } from "@thru/sdk/helpers";

import {
  decodeAuction,
  decodeClaim,
  decodeCollection,
  decodeConfig,
  decodeListing,
  decodeNft,
  type Auction,
  type Listing,
} from "@/chain/accounts";
import { fromRaw } from "@/chain/amount";
import {
  auctionAddress,
  claimAddress,
  collectionProfileAddress,
  listingAddress,
  marketConfigAddress,
  vaultAddress,
} from "@/chain/addresses";
import {
  bidIx,
  buyIx,
  cancelAuctionIx,
  cancelIx,
  createAuctionIx,
  listIx,
  settleAuctionIx,
  withdrawClaimIx,
} from "@/chain/instructions";
import { PROGRAM, type Currency } from "@/chain/network";
import type { WalletCall } from "./submit";

export type TradeConfig = { feeBps: number; treasury: string; treasuryUsd: string; usdMint: string };
export type TradeRoyalty = { bps: number; creator: string; creatorUsd: string } | null;
export type PieceRef = { address: string; mint: string; name: string };

// Control characters, zero-width marks and bidirectional overrides.
const HIDDEN = new RegExp("[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069]", "g");

/**
 * Piece names come from metadata anyone can write, and they end up in the
 * wallet's approval prompt. Strip control and direction-override characters,
 * cap the length and quote it, so a name cannot pass itself off as prompt text.
 */
export function quoted(name: string) {
  const clean = name.replace(HIDDEN, "").trim();
  return `“${clean.length > 40 ? `${clean.slice(0, 39)}…` : clean || "Untitled"}”`;
}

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
    label: `Buy ${quoted(piece.name)} for ${fromRaw(listing.price, listing.currency)} ${listing.currency}`,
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
    label: `List ${quoted(piece.name)} for ${fromRaw(price, currency)} ${currency}`,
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
    label: `Auction ${quoted(piece.name)} from ${fromRaw(terms.reserve, terms.currency)} ${terms.currency}`,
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

async function live(thru: Thru, address: string) {
  try {
    return await thru.accounts.get(address);
  } catch {
    return null;
  }
}

/** THRU can land here: a live EOA, or an account marked as taking native transfers. */
export async function receivesNative(thru: Thru, address: string) {
  const acc = await live(thru, address);
  const flags = acc?.meta?.flags;
  if (!acc || !flags || flags.isDeleted || flags.isCompressed) return false;
  return acc.meta?.owner?.toThruFmt() === PROGRAM.eoa || flags.isNativeReceiver;
}

/**
 * A THRUSD account `owner` holds on the market's mint: `hint` if it is still
 * theirs, otherwise their canonical one, which may need opening first. The
 * program accepts any of an owner's accounts, so a closed one blocks nothing.
 */
export async function usdAccountOf(thru: Thru, owner: string, mint: string, hint?: string | null) {
  if (hint) {
    const acc = await live(thru, hint);
    try {
      const t = acc && parseTokenAccountData(acc);
      if (t && t.owner === owner && t.mint === mint) return { address: hint, exists: true };
    } catch {}
  }
  const address = deriveTokenAccountAddress(thru, owner, mint, PROGRAM.token).address;
  return { address, exists: (await live(thru, address)) !== null };
}

/** Accounts someone has to open (anyone may, for any owner) before `call` can run. */
export type Plan = { opens: { owner: string; account: string }[]; call: WalletCall };

/** Opens a THRUSD account for `owner`, who need not be the one paying for it. */
export function openUsdAccountCall(thru: Thru, owner: string, mint: string, account: string): WalletCall {
  return {
    program: PROGRAM.token,
    readWrite: [account],
    readOnly: [mint, owner],
    stateUnits: 1,
    label: "Open a THRUSD account",
    build: async (at) =>
      createInitializeAccountInstruction({
        tokenAccountBytes: decodeAddress(account),
        mintAccountBytes: decodeAddress(mint),
        ownerAccountBytes: decodeAddress(owner),
        seedBytes: new Uint8Array(32),
        stateProof: await creationProof(thru, account),
      })({ getAccountIndex: (bytes: Uint8Array) => at(encodeAddress(bytes)) }),
  };
}

/** Where THRU for `owner` goes: their account if it takes transfers, else their claim. */
async function claimFor(thru: Thru, owner: string, currency: Currency) {
  const claim = claimAddress(owner);
  if (currency !== "THRU" || (await receivesNative(thru, owner))) return { claim, create: false };
  return { claim, create: (await live(thru, claim)) === null };
}

/** The leader's refund rides along so the program can hand it back in the same transaction. */
export async function bidPlan(
  thru: Thru,
  bidder: string,
  piece: PieceRef,
  auction: Pick<Auction, "currency" | "bidder" | "refund">,
  amount: bigint,
  vault: Vault,
  market: Pick<TradeConfig, "usdMint">,
  usdAccount: string | null,
): Promise<Plan> {
  const usdPay = auction.currency === "THRUSD";
  const payProgram = usdPay ? PROGRAM.token : await nativePayProgram(thru, bidder);
  const payFrom = usdPay ? (usdAccount ?? "") : bidder;
  const escrow = escrowOf(vault, auction.currency);
  const address = auctionAddress(piece.address);
  const config = marketConfigAddress();
  const opens: Plan["opens"] = [];

  let prevRefund = payFrom;
  let claim = { claim: claimAddress(bidder), create: false };
  if (auction.bidder) {
    if (usdPay) {
      const back = await usdAccountOf(thru, auction.bidder, market.usdMint, auction.refund);
      if (!back.exists) opens.push({ owner: auction.bidder, account: back.address });
      prevRefund = back.address;
    } else {
      prevRefund = auction.bidder;
    }
    claim = await claimFor(thru, auction.bidder, auction.currency);
  }

  return {
    opens,
    call: {
      program: PROGRAM.market,
      readWrite: [address, bidder, payFrom, vault.address, escrow, prevRefund, claim.claim],
      readOnly: [config, payProgram, PROGRAM.token],
      stateUnits: claim.create ? 1 : 0,
      label: `Bid ${fromRaw(amount, auction.currency)} ${auction.currency} on ${quoted(piece.name)}`,
      build: async (at) =>
        bidIx(at, {
          config,
          auction: address,
          bidder,
          payFrom,
          payProgram,
          vault: vault.address,
          escrow,
          prevRefund,
          claim: claim.claim,
          amount,
          proof: claim.create ? await creationProof(thru, claim.claim) : undefined,
        }),
    },
  };
}

/**
 * Anyone can close an auction once bidding is over. With no bids the piece
 * goes home; if the collection's authority took the piece out meanwhile, the
 * winner is refunded instead.
 */
export async function settlePlan(
  thru: Thru,
  piece: PieceRef,
  auction: Pick<Auction, "currency" | "seller" | "payout" | "bidder" | "refund">,
  market: TradeConfig,
  royalty: TradeRoyalty,
  vault: Vault,
): Promise<Plan> {
  const address = auctionAddress(piece.address);
  const nftBytes = (await live(thru, piece.address))?.data?.data;
  const held = Boolean(nftBytes && decodeNft(nftBytes)?.owner === address);
  const usd = auction.currency === "THRUSD";
  const treasury = usd ? market.treasuryUsd : market.treasury;
  const opens: Plan["opens"] = [];

  const payee = auction.bidder && !held ? auction.bidder : auction.seller;
  let payout = auction.payout;
  if (auction.bidder) {
    if (usd) {
      const to = await usdAccountOf(thru, payee, market.usdMint, payee === auction.seller ? auction.payout : auction.refund);
      if (!to.exists) opens.push({ owner: payee, account: to.address });
      payout = to.address;
    } else {
      payout = payee;
    }
  }

  let royaltyTo = treasury;
  if (auction.bidder && held && royalty?.bps) {
    if (usd) {
      const to = await usdAccountOf(thru, royalty.creator, market.usdMint, royalty.creatorUsd);
      if (!to.exists) opens.push({ owner: royalty.creator, account: to.address });
      royaltyTo = to.address;
    } else {
      royaltyTo = royalty.creator;
    }
  }

  const claim = auction.bidder ? await claimFor(thru, payee, auction.currency) : { claim: claimAddress(payee), create: false };
  const recipient = auction.bidder ?? auction.seller;
  const escrow = escrowOf(vault, auction.currency);
  const profile = collectionProfileAddress(piece.mint);
  const config = marketConfigAddress();

  return {
    opens,
    call: {
      program: PROGRAM.market,
      readWrite: [address, piece.address, piece.mint, recipient, vault.address, escrow, payout, treasury, royaltyTo, claim.claim],
      readOnly: [config, PROGRAM.nft, PROGRAM.token, profile],
      stateUnits: claim.create ? 1 : 0,
      label: !auction.bidder
        ? `Return ${quoted(piece.name)} to its seller`
        : held
          ? `Settle the auction of ${quoted(piece.name)}`
          : `Refund the winning bid on ${quoted(piece.name)}`,
      build: async (at) =>
        settleAuctionIx(at, {
          config,
          auction: address,
          nft: piece.address,
          mint: piece.mint,
          recipient,
          vault: vault.address,
          escrow,
          payout,
          treasury,
          collection: profile,
          royalty: royaltyTo,
          claim: claim.claim,
          proof: claim.create ? await creationProof(thru, claim.claim) : undefined,
        }),
    },
  };
}

export async function readClaim(thru: Thru, owner: string) {
  const bytes = await data(thru, claimAddress(owner));
  return bytes ? decodeClaim(bytes) : null;
}

export function withdrawClaimCall(owner: string, amount: bigint): WalletCall {
  const claim = claimAddress(owner);
  return {
    program: PROGRAM.market,
    readWrite: [claim, vaultAddress(), owner],
    label: `Withdraw ${fromRaw(amount, "THRU")} THRU the market held for you`,
    build: (at) => withdrawClaimIx(at, { claim, vault: vaultAddress(), to: owner }),
  };
}

export function cancelAuctionCall(seller: string, piece: PieceRef): WalletCall {
  const auction = auctionAddress(piece.address);
  return {
    program: PROGRAM.market,
    readWrite: [auction, piece.address, piece.mint, seller],
    readOnly: [PROGRAM.nft],
    label: `Call off the auction of ${quoted(piece.name)}`,
    build: (at) => cancelAuctionIx(at, { auction, nft: piece.address, mint: piece.mint, seller }),
  };
}

export function withdrawCall(seller: string, piece: PieceRef): WalletCall {
  const listing = listingAddress(piece.address);
  return {
    program: PROGRAM.market,
    readWrite: [listing, piece.address, piece.mint, seller],
    readOnly: [PROGRAM.nft],
    label: `Withdraw ${quoted(piece.name)}`,
    build: (at) => cancelIx(at, { listing, nft: piece.address, mint: piece.mint, seller }),
  };
}
