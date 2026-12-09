/**
 * Runs the same call builders the cart and the vault's bulk tools use, with
 * script keys standing in for the wallet: a bulk withdrawal, a bulk listing,
 * a two-piece checkout, and the pieces back on the shelf.
 *
 *   npm run batch
 */
import { deriveTokenAccountAddress } from "@thru/programs/token";

import { decodeNft } from "../src/chain/accounts";
import { listingAddress } from "../src/chain/addresses";
import { PROGRAM } from "../src/chain/network";
import { getHoldings } from "../src/chain/server";
import type { WalletCall } from "../src/wallet/submit";
import { buyCall, listCall, readConfig, readListing, readRoyalty, withdrawCall } from "../src/wallet/trade";
import { accountData, key, send, step, thru } from "./lib";

type Keys = Awaited<ReturnType<typeof key>>;

const exec = (who: Keys, call: WalletCall) =>
  send(who, {
    program: call.program,
    readWrite: call.readWrite,
    readOnly: call.readOnly,
    stateUnits: call.stateUnits,
    data: (at) => call.build(at),
  });

async function ownerOf(nft: string) {
  const bytes = await accountData(nft);
  return bytes ? decodeNft(bytes)?.owner : null;
}

function expect(ok: unknown, what: string) {
  if (!ok) throw new Error(`check failed: ${what}`);
  console.log(`  ✓ ${what}`);
}

async function main() {
  const people = [await key("alice"), await key("bob")];
  const config = await readConfig(thru);
  if (!config) throw new Error("market config missing");
  const usdOf = (owner: string) => deriveTokenAccountAddress(thru, owner, config.usdMint, PROGRAM.token).address;

  let seller: Keys | null = null;
  let shelf: Awaited<ReturnType<typeof getHoldings>>["listed"] = [];
  for (const who of people) {
    const listed = (await getHoldings(who.address)).listed.filter((l) => l.currency === "THRUSD");
    if (listed.length >= 2) {
      seller = who;
      shelf = listed.slice(0, 2);
      break;
    }
  }
  if (!seller) throw new Error("no tester has two THRUSD listings; run npm run seed first");
  const buyer = people.find((p) => p !== seller)!;
  const pieces = shelf.map((l) => ({ address: l.nft, mint: l.mint, name: l.piece.meta.name ?? `no. ${l.piece.id}` }));
  const original = shelf.map((l) => BigInt(l.price));

  step("bulk withdraw (seller)");
  for (const piece of pieces) await exec(seller, withdrawCall(seller.address, piece));
  for (const piece of pieces) expect((await ownerOf(piece.address)) === seller.address, `${piece.name} back in the seller's wallet`);

  step("bulk list (seller)");
  const prices = [1_500_000n, 2_500_000n];
  for (const [i, piece] of pieces.entries()) await exec(seller, await listCall(thru, piece, prices[i], "THRUSD", usdOf(seller.address)));
  for (const [i, piece] of pieces.entries()) {
    const l = await readListing(thru, piece.address);
    expect(l?.open && l.price === prices[i], `${piece.name} listed at ${Number(prices[i]) / 1e6} THRUSD`);
  }

  step("cart checkout (buyer)");
  for (const piece of pieces) {
    const l = (await readListing(thru, piece.address))!;
    const royalty = await readRoyalty(thru, piece.mint);
    const terms = { payout: l.payout, price: l.price, currency: l.currency };
    await exec(buyer, await buyCall(thru, buyer.address, piece, terms, config, royalty, usdOf(buyer.address)));
  }
  for (const piece of pieces) expect((await ownerOf(piece.address)) === buyer.address, `${piece.name} belongs to the buyer`);

  step("back on the shelf (buyer)");
  for (const [i, piece] of pieces.entries()) await exec(buyer, await listCall(thru, piece, original[i], "THRUSD", usdOf(buyer.address)));
  expect((await ownerOf(pieces[0].address)) === listingAddress(pieces[0].address), "piece sits in its listing again");

  console.log("\nbatch builders passed");
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
