import {
  BuyArgs,
  CancelArgs,
  ConfigureArgs,
  ListArgs,
  MarketInstruction,
  RepriceArgs,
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
    .set_price(p.price)
    .build();
  return market("buy", args);
}

export function repriceIx(
  at: IndexOf,
  p: { currency: Currency; config: string; listing: string; payout: string; price: bigint },
) {
  const args = RepriceArgs.builder()
    .set_currency(CURRENCY_CODE[p.currency])
    .set_config_idx(at(p.config))
    .set_listing_idx(at(p.listing))
    .set_payout_idx(at(p.payout))
    .set_price(p.price)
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
