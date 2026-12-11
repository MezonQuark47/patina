import {
  AcceptCollectionOfferArgs,
  AcceptOfferArgs,
  BidArgs,
  BuyArgs,
  CancelArgs,
  CancelAuctionArgs,
  CancelCollectionOfferArgs,
  CancelOfferArgs,
  CloseDropArgs,
  ConfigureArgs,
  CreateAuctionArgs,
  InitVaultArgs,
  ListArgs,
  MakeCollectionOfferArgs,
  MakeOfferArgs,
  MarketInstruction,
  MintDropArgs,
  RepriceArgs,
  SetAllowlistArgs,
  SetCollectionArgs,
  SetDropArgs,
  SetInfoArgs,
  SetProfileArgs,
  SetVerifiedArgs,
  SettleAuctionArgs,
  WithdrawClaimArgs,
} from "./generated/patina/market/types";
import {
  NftInitializeMintWithProof,
  NftInstruction,
  NftMintToWithProof,
  NftTransferArgs,
} from "./generated/thru/program/nft_token/types";
import { decodeAddress } from "@thru/sdk/helpers";

import { CURRENCY_CODE, PROGRAM, type Currency } from "./network";

/** Resolves an address to its slot in the final transaction account list. */
export type IndexOf = (address: string) => number;

const market = (variant: string, payload: Uint8Array) =>
  MarketInstruction.builder().payload().select(variant).writePayload(payload).finish().build();

const nft = (variant: string, payload: Uint8Array) =>
  NftInstruction.builder().payload().select(variant).writePayload(payload).finish().build();

export function configureIx(
  at: IndexOf,
  p: { config: string; feeBps: number; treasury: string; treasuryUsd: string; usdMint: string; proof?: Uint8Array },
) {
  const args = ConfigureArgs.builder()
    .set_config_idx(at(p.config))
    .set_fee_bps(p.feeBps)
    .set_treasury(decodeAddress(p.treasury))
    .set_treasury_usd(decodeAddress(p.treasuryUsd))
    .set_usd_mint(decodeAddress(p.usdMint))
    .proof()
    .write(p.proof ?? new Uint8Array())
    .finish()
    .build();
  return market("configure", args);
}

export type ListParams = {
  currency: Currency;
  config: string;
  listing: string;
  nft: string;
  mint: string;
  payout: string;
  price: bigint;
  /** Slot after which the listing can no longer be bought; 0 for never. */
  expirySlot?: bigint;
  /** Creation proof for the listing account. Omit when it already exists. */
  proof?: Uint8Array;
};

export function listIx(at: IndexOf, p: ListParams) {
  const args = ListArgs.builder()
    .set_currency(CURRENCY_CODE[p.currency])
    .set_config_idx(at(p.config))
    .set_listing_idx(at(p.listing))
    .set_nft_idx(at(p.nft))
    .set_mint_idx(at(p.mint))
    .set_nft_program_idx(at(PROGRAM.nft))
    .set_payout_idx(at(p.payout))
    .set_price(p.price)
    .set_expiry_slot(p.expirySlot ?? 0n)
    .proof()
    .write(p.proof ?? new Uint8Array())
    .finish()
    .build();
  return market("list", args);
}

export function cancelIx(at: IndexOf, p: { listing: string; nft: string; mint: string; seller: string }) {
  const args = CancelArgs.builder()
    .set_listing_idx(at(p.listing))
    .set_nft_idx(at(p.nft))
    .set_mint_idx(at(p.mint))
    .set_nft_program_idx(at(PROGRAM.nft))
    .set_seller_idx(at(p.seller))
    .build();
  return market("cancel", args);
}

export type BuyParams = {
  currency: Currency;
  config: string;
  listing: string;
  nft: string;
  mint: string;
  buyer: string;
  /** The buyer for THRU, the buyer's THRUSD token account for THRUSD. */
  payFrom: string;
  payout: string;
  treasury: string;
  /** EOA or wallet program for THRU, token program for THRUSD. */
  payProgram: string;
  /** Always the profile address for the mint, whether or not it exists yet. */
  collection: string;
  /** Creator's account for this currency; any account when there is no royalty. */
  royalty: string;
  price: bigint;
};

export function buyIx(at: IndexOf, p: BuyParams) {
  const args = BuyArgs.builder()
    .set_currency(CURRENCY_CODE[p.currency])
    .set_config_idx(at(p.config))
    .set_listing_idx(at(p.listing))
    .set_nft_idx(at(p.nft))
    .set_mint_idx(at(p.mint))
    .set_nft_program_idx(at(PROGRAM.nft))
    .set_buyer_idx(at(p.buyer))
    .set_pay_from_idx(at(p.payFrom))
    .set_payout_idx(at(p.payout))
    .set_treasury_idx(at(p.treasury))
    .set_pay_program_idx(at(p.payProgram))
    .set_collection_idx(at(p.collection))
    .set_royalty_idx(at(p.royalty))
    .set_price(p.price)
    .build();
  return market("buy", args);
}

export function repriceIx(
  at: IndexOf,
  p: { currency: Currency; config: string; listing: string; payout: string; price: bigint; expirySlot?: bigint },
) {
  const args = RepriceArgs.builder()
    .set_currency(CURRENCY_CODE[p.currency])
    .set_config_idx(at(p.config))
    .set_listing_idx(at(p.listing))
    .set_payout_idx(at(p.payout))
    .set_price(p.price)
    .set_expiry_slot(p.expirySlot ?? 0n)
    .build();
  return market("reprice", args);
}

export function nftMetadata(uri: string, flags: bigint): Uint8Array {
  const out = new Uint8Array(264);
  new DataView(out.buffer).setBigUint64(0, flags, true);
  const encoded = new TextEncoder().encode(uri);
  if (encoded.length > 256) throw new Error("Metadata URI is longer than 256 bytes");
  out.set(encoded, 8);
  return out;
}

export function nftInitializeMintIx(
  at: IndexOf,
  p: { mint: string; authority: string; seed: Uint8Array; proof: Uint8Array },
) {
  const args = NftInitializeMintWithProof.builder()
    .set_mint_account_idx(at(p.mint))
    .set_mint_authority(decodeAddress(p.authority))
    .set_seed(p.seed)
    .set_state_proof(p.proof)
    .build();
  return nft("initialize_mint", args);
}

export function nftMintToIx(
  at: IndexOf,
  p: { mint: string; nft: string; owner: string; uri: string; flags: bigint; proof: Uint8Array },
) {
  const args = NftMintToWithProof.builder()
    .set_mint_account_idx(at(p.mint))
    .set_nft_account_idx(at(p.nft))
    .set_owner_account_idx(at(p.owner))
    .set_metadata(nftMetadata(p.uri, p.flags))
    .set_state_proof(p.proof)
    .build();
  return nft("mint_to", args);
}

export function nftTransferIx(at: IndexOf, p: { nft: string; to: string; mint: string }) {
  const args = NftTransferArgs.builder()
    .set_nft_account_idx(at(p.nft))
    .set_dest_account_idx(at(p.to))
    .set_mint_account_idx(at(p.mint))
    .build();
  return nft("transfer", args);
}

const NAME_BYTES = 48;

function nameBytes(name: string): number[] {
  const out = new Uint8Array(NAME_BYTES);
  const encoded = new TextEncoder().encode(name.trim());
  if (encoded.length > NAME_BYTES) throw new Error("Collection name is longer than 48 bytes");
  out.set(encoded);
  return Array.from(out);
}

export function setCollectionIx(
  at: IndexOf,
  p: { config: string; collection: string; mint: string; creatorUsd: string; royaltyBps: number; creator: string; name: string; proof?: Uint8Array },
) {
  const args = SetCollectionArgs.builder()
    .set_config_idx(at(p.config))
    .set_collection_idx(at(p.collection))
    .set_mint_idx(at(p.mint))
    .set_creator_usd_idx(at(p.creatorUsd))
    .set_royalty_bps(p.royaltyBps)
    .set_creator(decodeAddress(p.creator))
    .set_name(nameBytes(p.name))
    .proof()
    .write(p.proof ?? new Uint8Array())
    .finish()
    .build();
  return market("set_collection", args);
}

export function initVaultIx(at: IndexOf, p: { config: string; vault: string; vaultUsd: string; proof?: Uint8Array }) {
  const args = InitVaultArgs.builder()
    .set_config_idx(at(p.config))
    .set_vault_idx(at(p.vault))
    .set_vault_usd_idx(at(p.vaultUsd))
    .proof()
    .write(p.proof ?? new Uint8Array())
    .finish()
    .build();
  return market("init_vault", args);
}

export type MakeOfferParams = {
  currency: Currency;
  config: string;
  offer: string;
  nft: string;
  mint: string;
  buyer: string;
  payFrom: string;
  payProgram: string;
  vault: string;
  /** The vault itself for THRU, the vault's THRUSD account for THRUSD. */
  escrow: string;
  price: bigint;
  /** 0 for an offer that stays open until withdrawn. */
  expirySlot: bigint;
  proof?: Uint8Array;
};

export function makeOfferIx(at: IndexOf, p: MakeOfferParams) {
  const args = MakeOfferArgs.builder()
    .set_currency(CURRENCY_CODE[p.currency])
    .set_config_idx(at(p.config))
    .set_offer_idx(at(p.offer))
    .set_nft_idx(at(p.nft))
    .set_mint_idx(at(p.mint))
    .set_buyer_idx(at(p.buyer))
    .set_pay_from_idx(at(p.payFrom))
    .set_pay_program_idx(at(p.payProgram))
    .set_vault_idx(at(p.vault))
    .set_escrow_idx(at(p.escrow))
    .set_price(p.price)
    .set_expiry_slot(p.expirySlot)
    .proof()
    .write(p.proof ?? new Uint8Array())
    .finish()
    .build();
  return market("make_offer", args);
}

export function cancelOfferIx(
  at: IndexOf,
  p: { config: string; offer: string; vault: string; escrow: string; refund: string },
) {
  const args = CancelOfferArgs.builder()
    .set_config_idx(at(p.config))
    .set_offer_idx(at(p.offer))
    .set_vault_idx(at(p.vault))
    .set_escrow_idx(at(p.escrow))
    .set_refund_idx(at(p.refund))
    .set_token_program_idx(at(PROGRAM.token))
    .build();
  return market("cancel_offer", args);
}

export type AcceptOfferParams = {
  config: string;
  offer: string;
  nft: string;
  mint: string;
  seller: string;
  /** The piece's listing account; only read when the piece is listed. */
  listing: string;
  buyer: string;
  vault: string;
  escrow: string;
  payout: string;
  treasury: string;
  collection: string;
  royalty: string;
  price: bigint;
};

export function acceptOfferIx(at: IndexOf, p: AcceptOfferParams) {
  const args = AcceptOfferArgs.builder()
    .set_config_idx(at(p.config))
    .set_offer_idx(at(p.offer))
    .set_nft_idx(at(p.nft))
    .set_mint_idx(at(p.mint))
    .set_nft_program_idx(at(PROGRAM.nft))
    .set_seller_idx(at(p.seller))
    .set_listing_idx(at(p.listing))
    .set_buyer_idx(at(p.buyer))
    .set_vault_idx(at(p.vault))
    .set_escrow_idx(at(p.escrow))
    .set_payout_idx(at(p.payout))
    .set_treasury_idx(at(p.treasury))
    .set_collection_idx(at(p.collection))
    .set_royalty_idx(at(p.royalty))
    .set_token_program_idx(at(PROGRAM.token))
    .set_price(p.price)
    .build();
  return market("accept_offer", args);
}

export type CreateAuctionParams = {
  currency: Currency;
  config: string;
  auction: string;
  nft: string;
  mint: string;
  payout: string;
  reserve: bigint;
  stepBps: number;
  durationSlots: bigint;
  /** Creation proof for the auction account. Omit when it already exists. */
  proof?: Uint8Array;
};

export function createAuctionIx(at: IndexOf, p: CreateAuctionParams) {
  const args = CreateAuctionArgs.builder()
    .set_currency(CURRENCY_CODE[p.currency])
    .set_config_idx(at(p.config))
    .set_auction_idx(at(p.auction))
    .set_nft_idx(at(p.nft))
    .set_mint_idx(at(p.mint))
    .set_nft_program_idx(at(PROGRAM.nft))
    .set_payout_idx(at(p.payout))
    .set_step_bps(p.stepBps)
    .set_reserve(p.reserve)
    .set_duration_slots(p.durationSlots)
    .proof()
    .write(p.proof ?? new Uint8Array())
    .finish()
    .build();
  return market("create_auction", args);
}

export type BidParams = {
  config: string;
  auction: string;
  bidder: string;
  /** The bidder for THRU, the bidder's THRUSD token account for THRUSD. */
  payFrom: string;
  payProgram: string;
  vault: string;
  escrow: string;
  /** Where the outbid leader's money goes back to; any account on the first bid. */
  prevRefund: string;
  /** The outbid leader's claim account, used only when THRU cannot land on their account. */
  claim: string;
  amount: bigint;
  /** Creation proof for the claim account, when it has to be opened. */
  proof?: Uint8Array;
};

export function bidIx(at: IndexOf, p: BidParams) {
  const args = BidArgs.builder()
    .set_config_idx(at(p.config))
    .set_auction_idx(at(p.auction))
    .set_bidder_idx(at(p.bidder))
    .set_pay_from_idx(at(p.payFrom))
    .set_pay_program_idx(at(p.payProgram))
    .set_vault_idx(at(p.vault))
    .set_escrow_idx(at(p.escrow))
    .set_prev_refund_idx(at(p.prevRefund))
    .set_token_program_idx(at(PROGRAM.token))
    .set_claim_idx(at(p.claim))
    .set_amount(p.amount)
    .proof()
    .write(p.proof ?? new Uint8Array())
    .finish()
    .build();
  return market("bid", args);
}

export function withdrawClaimIx(at: IndexOf, p: { claim: string; vault: string; to: string }) {
  const args = WithdrawClaimArgs.builder()
    .set_claim_idx(at(p.claim))
    .set_vault_idx(at(p.vault))
    .set_to_idx(at(p.to))
    .build();
  return market("withdraw_claim", args);
}

export type SettleAuctionParams = {
  config: string;
  auction: string;
  nft: string;
  mint: string;
  /** The winner, or the seller when nobody bid. */
  recipient: string;
  vault: string;
  escrow: string;
  /** The seller's account, or the winner's refund when the piece has left the auction. */
  payout: string;
  treasury: string;
  collection: string;
  royalty: string;
  /** Claim account of whoever `payout` belongs to; only used when THRU cannot land. */
  claim: string;
  proof?: Uint8Array;
};

export function settleAuctionIx(at: IndexOf, p: SettleAuctionParams) {
  const args = SettleAuctionArgs.builder()
    .set_config_idx(at(p.config))
    .set_auction_idx(at(p.auction))
    .set_nft_idx(at(p.nft))
    .set_mint_idx(at(p.mint))
    .set_nft_program_idx(at(PROGRAM.nft))
    .set_recipient_idx(at(p.recipient))
    .set_vault_idx(at(p.vault))
    .set_escrow_idx(at(p.escrow))
    .set_payout_idx(at(p.payout))
    .set_treasury_idx(at(p.treasury))
    .set_collection_idx(at(p.collection))
    .set_royalty_idx(at(p.royalty))
    .set_token_program_idx(at(PROGRAM.token))
    .set_claim_idx(at(p.claim))
    .proof()
    .write(p.proof ?? new Uint8Array())
    .finish()
    .build();
  return market("settle_auction", args);
}

export function cancelAuctionIx(at: IndexOf, p: { auction: string; nft: string; mint: string; seller: string }) {
  const args = CancelAuctionArgs.builder()
    .set_auction_idx(at(p.auction))
    .set_nft_idx(at(p.nft))
    .set_mint_idx(at(p.mint))
    .set_nft_program_idx(at(PROGRAM.nft))
    .set_seller_idx(at(p.seller))
    .build();
  return market("cancel_auction", args);
}

/** A UTF-8 string in a zero-padded field of exactly `size` bytes. */
export function fixedText(value: string, size: number, label: string): number[] {
  const encoded = new TextEncoder().encode(value.trim());
  if (encoded.length > size) throw new Error(`${label} is longer than ${size} bytes`);
  const out = new Uint8Array(size);
  out.set(encoded);
  return Array.from(out);
}

export type InfoFields = { about: string; website: string; x: string; discord: string };

export function setInfoIx(at: IndexOf, p: InfoFields & { info: string; mint: string; proof?: Uint8Array }) {
  const args = SetInfoArgs.builder()
    .set_info_idx(at(p.info))
    .set_mint_idx(at(p.mint))
    .set_about(fixedText(p.about, 200, "Description"))
    .set_website(fixedText(p.website, 96, "Website"))
    .set_x(fixedText(p.x, 16, "X handle"))
    .set_discord(fixedText(p.discord, 48, "Discord invite"))
    .proof()
    .write(p.proof ?? new Uint8Array())
    .finish()
    .build();
  return market("set_info", args);
}

export function setVerifiedIx(
  at: IndexOf,
  p: { verified: boolean; config: string; info: string; mint: string; collection: string; proof?: Uint8Array },
) {
  const args = SetVerifiedArgs.builder()
    .set_verified(p.verified ? 1 : 0)
    .set_config_idx(at(p.config))
    .set_info_idx(at(p.info))
    .set_mint_idx(at(p.mint))
    .set_collection_idx(at(p.collection))
    .proof()
    .write(p.proof ?? new Uint8Array())
    .finish()
    .build();
  return market("set_verified", args);
}

export type ProfileFields = { avatar: string | null; name: string; bio: string; website: string; x: string };

export function setProfileIx(at: IndexOf, p: ProfileFields & { profile: string; owner: string; proof?: Uint8Array }) {
  const args = SetProfileArgs.builder()
    .set_profile_idx(at(p.profile))
    .set_owner_idx(at(p.owner))
    .set_avatar(p.avatar ? decodeAddress(p.avatar) : new Uint8Array(32))
    .set_name(fixedText(p.name, 32, "Name"))
    .set_bio(fixedText(p.bio, 160, "Bio"))
    .set_website(fixedText(p.website, 96, "Website"))
    .set_x(fixedText(p.x, 16, "X handle"))
    .proof()
    .write(p.proof ?? new Uint8Array())
    .finish()
    .build();
  return market("set_profile", args);
}

export type MakeCollectionOfferParams = Omit<MakeOfferParams, "nft"> & { quantity: bigint };

export function makeCollectionOfferIx(at: IndexOf, p: MakeCollectionOfferParams) {
  const args = MakeCollectionOfferArgs.builder()
    .set_currency(CURRENCY_CODE[p.currency])
    .set_config_idx(at(p.config))
    .set_offer_idx(at(p.offer))
    .set_mint_idx(at(p.mint))
    .set_buyer_idx(at(p.buyer))
    .set_pay_from_idx(at(p.payFrom))
    .set_pay_program_idx(at(p.payProgram))
    .set_vault_idx(at(p.vault))
    .set_escrow_idx(at(p.escrow))
    .set_price(p.price)
    .set_quantity(p.quantity)
    .set_expiry_slot(p.expirySlot)
    .proof()
    .write(p.proof ?? new Uint8Array())
    .finish()
    .build();
  return market("make_collection_offer", args);
}

export function cancelCollectionOfferIx(at: IndexOf, p: { config: string; offer: string; vault: string; escrow: string; refund: string }) {
  const args = CancelCollectionOfferArgs.builder()
    .set_config_idx(at(p.config))
    .set_offer_idx(at(p.offer))
    .set_vault_idx(at(p.vault))
    .set_escrow_idx(at(p.escrow))
    .set_refund_idx(at(p.refund))
    .set_token_program_idx(at(PROGRAM.token))
    .build();
  return market("cancel_collection_offer", args);
}

export function acceptCollectionOfferIx(at: IndexOf, p: AcceptOfferParams) {
  const args = AcceptCollectionOfferArgs.builder()
    .set_config_idx(at(p.config))
    .set_offer_idx(at(p.offer))
    .set_nft_idx(at(p.nft))
    .set_mint_idx(at(p.mint))
    .set_nft_program_idx(at(PROGRAM.nft))
    .set_seller_idx(at(p.seller))
    .set_listing_idx(at(p.listing))
    .set_buyer_idx(at(p.buyer))
    .set_vault_idx(at(p.vault))
    .set_escrow_idx(at(p.escrow))
    .set_payout_idx(at(p.payout))
    .set_treasury_idx(at(p.treasury))
    .set_collection_idx(at(p.collection))
    .set_royalty_idx(at(p.royalty))
    .set_token_program_idx(at(PROGRAM.token))
    .set_price(p.price)
    .build();
  return market("accept_collection_offer", args);
}

export type DropTerms = {
  currency: Currency;
  price: bigint;
  /** What the allowlist pays before publicSlot. */
  allowPrice: bigint;
  startSlot: bigint;
  publicSlot: bigint;
  /** 0 to run until sold out. */
  endSlot: bigint;
  /** 0 for an open edition, which needs an end. */
  supply: bigint;
  /** 0 for no limit. */
  walletLimit: number;
  /** Metadata URI for every piece; "{n}" becomes the piece's number. */
  uri: string;
};

export function setDropIx(
  at: IndexOf,
  p: DropTerms & { config: string; drop: string; mint: string; collection: string; payout: string; proof?: Uint8Array },
) {
  const args = SetDropArgs.builder()
    .set_currency(CURRENCY_CODE[p.currency])
    .set_config_idx(at(p.config))
    .set_drop_idx(at(p.drop))
    .set_mint_idx(at(p.mint))
    .set_nft_program_idx(at(PROGRAM.nft))
    .set_collection_idx(at(p.collection))
    .set_payout_idx(at(p.payout))
    .set_wallet_limit(p.walletLimit)
    .set_price(p.price)
    .set_allow_price(p.allowPrice)
    .set_start_slot(p.startSlot)
    .set_public_slot(p.publicSlot)
    .set_end_slot(p.endSlot)
    .set_supply(p.supply)
    .set_uri(fixedText(p.uri, 256, "Metadata URI"))
    .proof()
    .write(p.proof ?? new Uint8Array())
    .finish()
    .build();
  return market("set_drop", args);
}

export function closeDropIx(at: IndexOf, p: { drop: string; mint: string }) {
  const args = CloseDropArgs.builder().set_drop_idx(at(p.drop)).set_mint_idx(at(p.mint)).set_nft_program_idx(at(PROGRAM.nft)).build();
  return market("close_drop", args);
}

export type MintDropParams = {
  currency: Currency;
  config: string;
  drop: string;
  mint: string;
  nft: string;
  buyer: string;
  payFrom: string;
  payProgram: string;
  payout: string;
  treasury: string;
  allowlist: string;
  receipt: string;
  /** The buyer's place in the allowlist; only read before the public sale. */
  allowPos: number;
  price: bigint;
  /** The drop's opened_slot as the buyer saw it; the mint fails if the terms changed since. */
  openedSlot: bigint;
  nftProof: Uint8Array;
  /** Only when the drop limits mints per wallet and this wallet has no receipt yet. */
  receiptProof?: Uint8Array;
};

export function mintDropIx(at: IndexOf, p: MintDropParams) {
  const proof = new Uint8Array(p.nftProof.length + (p.receiptProof?.length ?? 0));
  proof.set(p.nftProof);
  if (p.receiptProof) proof.set(p.receiptProof, p.nftProof.length);
  const args = MintDropArgs.builder()
    .set_currency(CURRENCY_CODE[p.currency])
    .set_config_idx(at(p.config))
    .set_drop_idx(at(p.drop))
    .set_mint_idx(at(p.mint))
    .set_nft_idx(at(p.nft))
    .set_nft_program_idx(at(PROGRAM.nft))
    .set_buyer_idx(at(p.buyer))
    .set_pay_from_idx(at(p.payFrom))
    .set_pay_program_idx(at(p.payProgram))
    .set_payout_idx(at(p.payout))
    .set_treasury_idx(at(p.treasury))
    .set_allowlist_idx(at(p.allowlist))
    .set_receipt_idx(at(p.receipt))
    .set_allow_pos(p.allowPos)
    .set_price(p.price)
    .set_opened_slot(p.openedSlot)
    .set_nft_proof_sz(p.nftProof.length)
    .proof()
    .write(proof)
    .finish()
    .build();
  return market("mint_drop", args);
}

/** Addresses written per transaction when filling an allowlist. */
export const ALLOWLIST_CHUNK = 64;

export function setAllowlistIx(
  at: IndexOf,
  p: { drop: string; allowlist: string; total: number; offset: number; addresses: string[]; proof?: Uint8Array },
) {
  const proof = p.proof ?? new Uint8Array();
  const data = new Uint8Array(proof.length + p.addresses.length * 32);
  data.set(proof);
  p.addresses.forEach((a, i) => data.set(decodeAddress(a), proof.length + i * 32));
  const args = SetAllowlistArgs.builder()
    .set_drop_idx(at(p.drop))
    .set_allowlist_idx(at(p.allowlist))
    .set_total(p.total)
    .set_offset(p.offset)
    .set_proof_sz(proof.length)
    .data()
    .write(data)
    .finish()
    .build();
  return market("set_allowlist", args);
}
