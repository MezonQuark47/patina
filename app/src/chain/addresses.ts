import { deriveAddress, deriveProgramAddress } from "@thru/sdk";
import { decodeAddress } from "@thru/sdk/helpers";

import { PROGRAM } from "./network";

export function seed32(text: string): Uint8Array {
  const bytes = new TextEncoder().encode(text);
  if (bytes.length > 32) throw new Error("Seed is longer than 32 bytes");
  const out = new Uint8Array(32);
  out.set(bytes);
  return out;
}

function u64le(value: bigint): Uint8Array {
  const out = new Uint8Array(8);
  new DataView(out.buffer).setBigUint64(0, value, true);
  return out;
}

const pda = (program: string, seed: Uint8Array) =>
  deriveProgramAddress({ programAddress: program, seed }).address;

export const CONFIG_SEED = seed32("patina.config");

export const marketConfigAddress = () => pda(PROGRAM.market, CONFIG_SEED);

/** One listing account per NFT, seeded with the NFT account's own address. */
export const listingAddress = (nft: string) => pda(PROGRAM.market, decodeAddress(nft));

/** The NFT program places token #id of a collection at sha256(mint || id_le). */
export function nftAddress(mint: string, id: bigint): string {
  const seed = deriveAddress([decodeAddress(mint), u64le(id)]).bytes;
  return pda(PROGRAM.nft, seed);
}

export const nftMintAddress = (seed: Uint8Array) => pda(PROGRAM.nft, seed);
