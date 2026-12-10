/**
 * What market 3.0 added, run on betanet through the same call builders the
 * site uses: listing expiry (and widening a pre-3.0 listing), the new auction
 * rules, collection details and verification, profiles, and collection offers,
 * including the reverts each of them should produce.
 *
 *   npm run v3
 *   npm run v3 -- --from offers     start at a later section (details, profiles, expiry, widen, auctions, offers)
 */
import { randomBytes } from "node:crypto";

import { deriveTokenAccountAddress, parseTokenAccountData } from "@thru/programs/token";

import { decodeListing, decodeNft, decodeNftMint, LISTING_SIZE, LISTING_V2_SIZE } from "../src/chain/accounts";
import { collectionOfferAddress, listingAddress, nftAddress, nftMintAddress, seed32, vaultAddress } from "../src/chain/addresses";
import { nftMintToIx } from "../src/chain/instructions";
import { plateUri } from "../src/chain/metadata";
import { PROGRAM } from "../src/chain/network";
import type { WalletCall } from "../src/wallet/submit";
import {
  acceptCollectionOfferCall,
  auctionCall,
  bidPlan,
  buyCall,
  cancelCollectionOfferCall,
  collectionOfferCall,
  infoCall,
  listCall,
  openUsdAccountCall,
  profileCall,
  readAuction,
  readCollectionOffer,
  readConfig,
  readInfo,
  readListing,
  readProfile,
  readRoyalty,
  repriceCall,
  verifyCall,
  withdrawCall,
  type PieceRef,
  type Plan,
} from "../src/wallet/trade";
import { accountData, check, creationProof, key, send, step, thru, withRetry } from "./lib";

type Keys = Awaited<ReturnType<typeof key>>;

const COLLECTION = "Hammer Proofs";
const FOUNDRY_MINT = "tahk0GK5gKxLcNBlhpKzVZ-PZUY96WoEQ4RouypXfck6eY";

const exec = (who: Keys, call: WalletCall) =>
  send(who, { program: call.program, readWrite: call.readWrite, readOnly: call.readOnly, stateUnits: call.stateUnits, data: (at) => call.build(at) });

async function reverts(label: string, code: number, run: () => Promise<unknown>) {
  try {
    await run();
  } catch (err) {
    const hex = `0x${code.toString(16)}`;
    check(String(err).includes(hex), `${label}: expected ${hex}, got ${err}`);
    console.log(`  reverted as expected (${label}, ${hex})`);
    return;
  }
  throw new Error(`${label} should have reverted`);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const height = async () => BigInt((await withRetry(() => thru.blocks.getBlockHeight())).finalized);
const ownerOf = async (nft: string) => decodeNft((await accountData(nft))!)!.owner;
const sizeOf = async (address: string) => (await accountData(address))?.length ?? 0;

async function waitFor(slot: bigint) {
  while ((await height()) <= slot) await sleep(1_500);
}

const SECTIONS = ["details", "profiles", "expiry", "widen", "auctions", "offers"];
const from = SECTIONS.indexOf(process.argv[process.argv.indexOf("--from") + 1] ?? "");
const runs = (section: string) => process.argv.indexOf("--from") === -1 || SECTIONS.indexOf(section) >= from;

async function main() {
  const alice = await key("alice");
  const bob = await key("bob");
  const admin = await key("admin");
  const config = await readConfig(thru);
  check(config, "market config");
  const usdOf = (who: Keys) => deriveTokenAccountAddress(thru, who.address, config.usdMint, PROGRAM.token).address;
  const usdBalance = async (who: Keys) => parseTokenAccountData(await withRetry(() => thru.accounts.get(usdOf(who)))).amount;
  const vault = { address: vaultAddress(), usdAccount: "" };
  vault.usdAccount = deriveTokenAccountAddress(thru, vault.address, config.usdMint, PROGRAM.token).address;

  const mint = nftMintAddress(seed32("patina.hammer.proofs"));
  check((await accountData(mint)) !== null, `${COLLECTION} exists (run npm run auctions once)`);
  const royalty = await readRoyalty(thru, mint);

  async function cast(title: string): Promise<PieceRef> {
    const state = decodeNftMint((await accountData(mint))!)!;
    const nft = nftAddress(mint, state.nextId);
    const uri = plateUri(randomBytes(12).toString("hex"), title, COLLECTION);
    await send(alice, {
      program: PROGRAM.nft,
      readWrite: [mint, nft, bob.address],
      stateUnits: 1,
      data: async (at) => nftMintToIx(at, { mint, nft, owner: bob.address, uri, flags: 3n, proof: await creationProof(nft) }),
    });
    return { address: nft, mint, name: title };
  }

  if (runs("details")) {
    step("collection details and verification");
    const links = { website: "https://example.com/hammer-proofs", x: "patina", discord: "" };
    await exec(alice, await infoCall(thru, mint, COLLECTION, { about: "Auction lots cast to test the market.", ...links }));
    let info = await readInfo(thru, mint);
    check(info && info.about === "Auction lots cast to test the market." && info.website === links.website && !info.verified, "alice saved the details");
    await reverts("someone else writing the details", 0x7007, async () => exec(bob, await infoCall(thru, mint, COLLECTION, { about: "Not mine", ...links })));
    await reverts("a non-admin verifying", 0x7007, async () => exec(bob, await verifyCall(thru, mint, true)));
    await exec(admin, await verifyCall(thru, mint, true));
    info = await readInfo(thru, mint);
    check(info?.verified && info.verifiedName === COLLECTION, "verified under its current name");
    await exec(alice, await infoCall(thru, mint, COLLECTION, { about: "Auction lots, cast on betanet.", ...links }));
    check((await readInfo(thru, mint))?.verified, "a new description keeps the badge");
    await exec(alice, await infoCall(thru, mint, COLLECTION, { about: "Auction lots, cast on betanet.", ...links, website: "https://example.org/elsewhere" }));
    check(!(await readInfo(thru, mint))?.verified, "a new link drops the badge");
    await exec(alice, await infoCall(thru, mint, COLLECTION, { about: "Auction lots, cast on betanet.", ...links }));
    await exec(admin, await verifyCall(thru, mint, true));
    check((await readInfo(thru, mint))?.verified, "verified again");
    console.log("  details saved; verified; a link change cleared it; re-verified");
  }

  if (runs("profiles")) {
    step("profiles");
    await exec(
      bob,
      await profileCall(thru, bob.address, { avatar: null, name: "Bob", bio: "Consigns lots to the hammer.", website: "https://example.com/bob", x: "bob" }),
    );
    const profile = await readProfile(thru, bob.address);
    check(profile?.name === "Bob" && profile.bio === "Consigns lots to the hammer." && profile.x === "bob" && profile.avatar === null, "bob's profile");
    await reverts("writing someone else's profile", 0x7007, async () =>
      exec(alice, await profileCall(thru, bob.address, { avatar: null, name: "Not Bob", bio: "", website: "", x: "" })),
    );
    console.log("  bob saved a profile; alice could not overwrite it");
  }

  if (runs("expiry")) {
    step("listing expiry");
    const [lotE, lotF] = [await cast("Lot E"), await cast("Lot F")];
    const soon = (await height()) + 40n;
    await exec(bob, await listCall(thru, lotE, 10_000n, "THRUSD", usdOf(bob), soon));
    await exec(bob, await listCall(thru, lotF, 10_000n, "THRUSD", usdOf(bob), (await height()) + 100_000n));
    const listedE = await readListing(thru, lotE.address);
    check(listedE?.open && listedE.expirySlot === soon && (await sizeOf(listingAddress(lotE.address))) === LISTING_V2_SIZE, "Lot E listed with an expiry");
    await reverts("listing with an expiry already past", 0x7020, async () => exec(bob, repriceCall(lotF, 10_000n, "THRUSD", usdOf(bob), 1n)));
    await exec(alice, await buyCall(thru, alice.address, lotF, { payout: usdOf(bob), price: 10_000n, currency: "THRUSD" }, config, royalty, usdOf(alice)));
    check((await ownerOf(lotF.address)) === alice.address, "an unexpired listing sells");
    await waitFor(soon);
    await reverts("buying a lapsed listing", 0x7020, async () =>
      exec(alice, await buyCall(thru, alice.address, lotE, { payout: usdOf(bob), price: 10_000n, currency: "THRUSD" }, config, royalty, usdOf(alice))),
    );
    await exec(admin, withdrawCall(bob.address, lotE));
    check((await ownerOf(lotE.address)) === bob.address && !(await readListing(thru, lotE.address))?.open, "anyone swept the lapsed listing back to bob");
    console.log("  Lot F sold before its expiry; Lot E lapsed, refused a buyer, and was swept back to bob");
  }

  if (runs("widen")) {
    step("an old listing is widened when repriced");
    const old = await findOldListing([alice.address, bob.address]);
    if (old) {
      const who = old.seller === alice.address ? alice : bob;
      const before = old.listing;
      await exec(who, repriceCall({ address: before.nft, mint: before.mint, name: "old listing" }, before.price, before.currency, before.payout, 0n));
      const after = await readListing(thru, before.nft);
      check(
        (await sizeOf(old.address)) === LISTING_V2_SIZE &&
          after?.open &&
          after.price === before.price &&
          after.sales === before.sales &&
          after.expirySlot === 0n,
        "the listing kept its terms and history in the new layout",
      );
      console.log(`  ${old.address.slice(0, 8)}… went from ${LISTING_SIZE} to ${LISTING_V2_SIZE} bytes`);
    } else {
      console.log("  no pre-3.0 listing left to widen");
    }
  }

  if (runs("auctions")) {
    step("auction rules");
    const lotG = await cast("Lot G");
    await reverts("an auction with no minimum raise", 0x700a, async () =>
      exec(bob, await auctionCall(thru, lotG, { currency: "THRUSD", reserve: 10_000n, stepBps: 0, durationSlots: 60n, payout: usdOf(bob) })),
    );
    await exec(bob, await auctionCall(thru, lotG, { currency: "THRUSD", reserve: 10_000n, stepBps: 100, durationSlots: 60n, payout: usdOf(bob) }));
    const bid = async (who: Keys, amount: bigint) => {
      const a = (await readAuction(thru, lotG.address))!;
      const plan: Plan = await bidPlan(thru, who.address, lotG, a, amount, vault, config, usdOf(who));
      for (const open of plan.opens) await exec(who, openUsdAccountCall(thru, open.owner, config.usdMint, open.account));
      return exec(who, plan.call);
    };
    await bid(alice, 10_000n);
    await reverts("the leader raising their own bid", 0x700e, () => bid(alice, 20_000n));
    await reverts("a raise under 1%", 0x701d, () => bid(admin, 10_099n));
    await bid(admin, 10_100n);
    check((await readAuction(thru, lotG.address))?.bidder === admin.address, "admin leads at 1% over");
    console.log("  no zero-step auctions, no raising your own lead, 1% minimum raise (the keeper settles Lot G)");
  }

  if (runs("offers")) {
    step("collection offers");
    const [lotH, lotI] = [await cast("Lot H"), await cast("Lot I")];
    await exec(bob, await listCall(thru, lotI, 50_000n, "THRUSD", usdOf(bob)));
    const offerAddr = collectionOfferAddress(mint, alice.address);
    const existing = await readCollectionOffer(thru, mint, alice.address);
    if (existing?.open) await exec(alice, cancelCollectionOfferCall({ address: offerAddr, currency: existing.currency }, COLLECTION, vault, usdOf(alice)));

    const terms = { currency: "THRUSD" as const, price: 20_000n, quantity: 2n, expirySlot: 0n };
    await reverts("an offer for no pieces", 0x7023, async () =>
      exec(alice, await collectionOfferCall(thru, alice.address, { mint, name: COLLECTION }, { ...terms, quantity: 0n }, vault, usdOf(alice))),
    );
    await reverts("an offer for 51 pieces", 0x7023, async () =>
      exec(alice, await collectionOfferCall(thru, alice.address, { mint, name: COLLECTION }, { ...terms, quantity: 51n }, vault, usdOf(alice))),
    );
    const aliceBefore = await usdBalance(alice);
    await exec(alice, await collectionOfferCall(thru, alice.address, { mint, name: COLLECTION }, terms, vault, usdOf(alice)));
    check((await usdBalance(alice)) === aliceBefore - 40_000n, "price × quantity went into the vault");

    const offer = { address: offerAddr, buyer: alice.address, price: 20_000n, currency: "THRUSD" as const };
    const sell = (piece: PieceRef, listed: boolean, o = offer) => acceptCollectionOfferCall(bob.address, piece, o, listed, config, royalty, vault, usdOf(bob));
    await reverts("someone else withdrawing the offer", 0x7007, () => exec(bob, cancelCollectionOfferCall(offer, COLLECTION, vault, usdOf(alice))));
    await reverts("a piece from another collection", 0x7005, () => exec(bob, sell({ address: nftAddress(FOUNDRY_MINT, 0n), mint, name: "Quench" }, false)));
    await reverts("a different price", 0x700d, () => exec(bob, sell(lotH, false, { ...offer, price: 19_999n })));

    const bobBefore = await usdBalance(bob);
    await exec(bob, sell(lotH, false));
    let o = await readCollectionOffer(thru, mint, alice.address);
    check((await ownerOf(lotH.address)) === alice.address && o?.open && o.quantity === 1n && o.filled === 1n, "Lot H sold into the offer; one to go");
    check((await usdBalance(bob)) > bobBefore, "bob was paid");
    await exec(bob, sell(lotI, true));
    o = await readCollectionOffer(thru, mint, alice.address);
    const listingI = await readListing(thru, lotI.address);
    check((await ownerOf(lotI.address)) === alice.address && !o?.open && o?.filled === 2n, "Lot I, listed, filled the offer");
    check(listingI && !listingI.open && listingI.lastBuyer === alice.address, "and its listing records the sale");
    await reverts("filling a filled offer", 0x7016, () => exec(bob, sell(lotH, false)));

    await exec(
      alice,
      await collectionOfferCall(thru, alice.address, { mint, name: COLLECTION }, { ...terms, price: 10_000n, quantity: 3n }, vault, usdOf(alice)),
    );
    const beforeCancel = await usdBalance(alice);
    await exec(alice, cancelCollectionOfferCall(offer, COLLECTION, vault, usdOf(alice)));
    check(
      (await usdBalance(alice)) === beforeCancel + 30_000n && !(await readCollectionOffer(thru, mint, alice.address))?.open,
      "withdrawing refunds all three",
    );
    console.log("  a two-piece offer filled from a wallet and from a listing; a three-piece one withdrawn in full");
  }

  console.log("\nall 3.0 checks passed");
}

/** An open pre-3.0 listing by one of the test wallets, if any is left. */
async function findOldListing(sellers: string[]) {
  const { Filter, FilterParamValue, PageRequest } = await import("@thru/sdk");
  const filter = new Filter({
    expression: "account.meta.owner.value == params.owner_bytes && account.meta.data_size == uint(196)",
    params: { owner_bytes: FilterParamValue.pubkey(PROGRAM.market) },
  });
  const res = await withRetry(() => thru.accounts.list({ filter, page: new PageRequest({ pageSize: 200 }) }));
  for (const a of res.accounts) {
    const address = a.address.toThruFmt();
    const bytes = await accountData(address);
    const listing = bytes && decodeListing(bytes);
    if (listing?.open && sellers.includes(listing.seller)) return { address, seller: listing.seller, listing };
  }
  return null;
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
