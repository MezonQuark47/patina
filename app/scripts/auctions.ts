/**
 * Auctions on betanet, through the same call builders the site uses: a THRU
 * and a THRUSD auction run side by side, bids outbid and refunded, the
 * reverts that should happen, settlement with fee and royalty, and two
 * auctions left running on the shelf.
 *
 *   npm run auctions
 */
import { randomBytes } from "node:crypto";

import { deriveTokenAccountAddress, parseTokenAccountData } from "@thru/programs/token";

import { decodeNft, decodeNftMint } from "../src/chain/accounts";
import { feeFor, toRaw } from "../src/chain/amount";
import { collectionProfileAddress, marketConfigAddress, nftAddress, nftMintAddress, seed32, vaultAddress } from "../src/chain/addresses";
import { nftInitializeMintIx, nftMintToIx, setCollectionIx } from "../src/chain/instructions";
import { plateUri } from "../src/chain/metadata";
import { PROGRAM, type Currency } from "../src/chain/network";
import type { WalletCall } from "../src/wallet/submit";
import {
  auctionCall,
  bidCall,
  cancelAuctionCall,
  readAuction,
  readConfig,
  readRoyalty,
  settleCall,
  type PieceRef,
} from "../src/wallet/trade";
import { accountData, balance, check, creationProof, key, send, step, thru, withRetry } from "./lib";

type Keys = Awaited<ReturnType<typeof key>>;

const COLLECTION = "Hammer Proofs";
const ROYALTY_BPS = 500;

const exec = (who: Keys, call: WalletCall) =>
  send(who, {
    program: call.program,
    readWrite: call.readWrite,
    readOnly: call.readOnly,
    stateUnits: call.stateUnits,
    data: (at) => call.build(at),
  });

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

const ownerOf = async (nft: string) => decodeNft((await accountData(nft))!)!.owner;
const height = async () => (await withRetry(() => thru.blocks.getBlockHeight())).finalized;
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function main() {
  const alice = await key("alice");
  const bob = await key("bob");
  const admin = await key("admin");
  const config = await readConfig(thru);
  check(config, "market config");
  const vault = { address: vaultAddress(), usdAccount: "" };
  const v = await accountData(vault.address);
  check(v, "vault");
  vault.usdAccount = deriveTokenAccountAddress(thru, vault.address, config.usdMint, PROGRAM.token).address;
  const usdOf = (who: Keys) => deriveTokenAccountAddress(thru, who.address, config.usdMint, PROGRAM.token).address;
  const usdBalance = async (who: Keys) => parseTokenAccountData(await withRetry(() => thru.accounts.get(usdOf(who)))).amount;

  step(`${COLLECTION} (alice creates, bob consigns)`);
  const seed = seed32("patina.hammer.proofs");
  const mint = nftMintAddress(seed);
  if ((await accountData(mint)) === null) {
    await send(alice, {
      program: PROGRAM.nft,
      readWrite: [mint],
      stateUnits: 1,
      data: async (at) => nftInitializeMintIx(at, { mint, authority: alice.address, seed, proof: await creationProof(mint) }),
    });
  }
  const profile = collectionProfileAddress(mint);
  const hasProfile = (await accountData(profile)) !== null;
  await send(alice, {
    program: PROGRAM.market,
    readWrite: [profile],
    readOnly: [marketConfigAddress(), mint, usdOf(alice)],
    stateUnits: hasProfile ? 0 : 1,
    data: async (at) =>
      setCollectionIx(at, {
        config: marketConfigAddress(),
        collection: profile,
        mint,
        creatorUsd: usdOf(alice),
        royaltyBps: ROYALTY_BPS,
        creator: alice.address,
        name: COLLECTION,
        proof: hasProfile ? undefined : await creationProof(profile),
      }),
  });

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
  const [lotThru, lotUsd, lotCancel] = [await cast("Lot A"), await cast("Lot B"), await cast("Lot C")];
  console.log(`  cast three lots to bob`);

  step("open three auctions (bob)");
  const open = async (piece: PieceRef, currency: Currency, reserve: bigint, stepBps: number, durationSlots: bigint) => {
    const payout = currency === "THRU" ? bob.address : usdOf(bob);
    await exec(bob, await auctionCall(thru, piece, { currency, reserve, stepBps, durationSlots, payout }));
    const a = await readAuction(thru, piece.address);
    check(a?.open && a.reserve === reserve && a.seller === bob.address, `${piece.name} open`);
    return a;
  };
  const startThru = await open(lotThru, "THRU", 1_000n, 1000, 90n);
  await open(lotUsd, "THRUSD", 2_000_000n, 500, 90n);
  await open(lotCancel, "THRU", 1n, 0, 90n);
  check((await ownerOf(lotThru.address)) !== bob.address, "the auction holds the piece");
  console.log("  Lot A in THRU from 1000 raw, Lot B in THRUSD from 2, Lot C in THRU");

  const bid = async (who: Keys, piece: PieceRef, amount: bigint) => {
    const a = (await readAuction(thru, piece.address))!;
    return exec(who, await bidCall(thru, who.address, piece, a, amount, vault, usdOf(who)));
  };

  step("bids in THRU");
  await reverts("seller bidding", 0x700e, () => bid(bob, lotThru, 1_000n));
  await reverts("under the reserve", 0x701d, () => bid(alice, lotThru, 999n));
  const vaultBefore = await balance(vault.address);
  await bid(alice, lotThru, 1_000n);
  await reverts("does not clear the step", 0x701d, () => bid(admin, lotThru, 1_050n));
  await bid(admin, lotThru, 1_100n);
  const afterThru = (await readAuction(thru, lotThru.address))!;
  check(afterThru.bidder === admin.address && afterThru.bid === 1_100n && afterThru.bids === 2n, "admin leads at 1100 after two bids");
  check((await balance(vault.address)) - vaultBefore === 1_100n, "vault holds only the leading bid; alice was refunded");
  check(afterThru.endSlot > startThru!.endSlot, `a late bid pushed the close from ${startThru!.endSlot} to ${afterThru.endSlot}`);
  console.log("  alice 1000, admin 1100; alice refunded, close extended");

  step("bids in THRUSD");
  const aliceUsd = await usdBalance(alice);
  await bid(alice, lotUsd, 2_000_000n);
  check((await usdBalance(alice)) === aliceUsd - 2_000_000n, "alice's 2 THRUSD in escrow");
  await bid(admin, lotUsd, 2_100_000n);
  check((await usdBalance(alice)) === aliceUsd, "alice refunded when admin bid 2.1");

  step("cancelling");
  await reverts("cancel with a bid in", 0x701c, () => exec(bob, cancelAuctionCall(bob.address, lotThru)));
  await exec(bob, cancelAuctionCall(bob.address, lotCancel));
  check((await ownerOf(lotCancel.address)) === bob.address, "Lot C back with bob");

  step("settling");
  const royalty = await readRoyalty(thru, mint);
  const settleOf = async (piece: PieceRef) => settleCall(piece, (await readAuction(thru, piece.address))!, config, royalty, vault);
  await reverts("settle while bidding runs", 0x701c, async () => exec(alice, await settleOf(lotThru)));

  const lotB = (await readAuction(thru, lotUsd.address))!;
  const closes = afterThru.endSlot > lotB.endSlot ? afterThru.endSlot : lotB.endSlot;
  process.stdout.write(`  waiting for slot ${closes}`);
  while ((await height()) <= closes + 2n) {
    await sleep(3_000);
    process.stdout.write(".");
  }
  console.log();

  await reverts("bid after the close", 0x701b, () => bid(alice, lotThru, 5_000n));

  const bobThru = await balance(bob.address);
  await exec(alice, await settleOf(lotThru));
  check((await ownerOf(lotThru.address)) === admin.address, "Lot A delivered to admin");
  const net = (p: bigint) => p - feeFor(p, config.feeBps) - feeFor(p, ROYALTY_BPS);
  check((await balance(bob.address)) - bobThru === net(1_100n), `bob received ${net(1_100n)} raw THRU after fee and royalty`);

  const [bobUsd, aliceUsd2] = [await usdBalance(bob), await usdBalance(alice)];
  await exec(bob, await settleOf(lotUsd));
  check((await ownerOf(lotUsd.address)) === admin.address, "Lot B delivered to admin");
  check((await usdBalance(bob)) - bobUsd === net(2_100_000n), "bob received his THRUSD less fee and royalty");
  check((await usdBalance(alice)) - aliceUsd2 === feeFor(2_100_000n, ROYALTY_BPS), "alice received the 5% royalty");
  await reverts("settle twice", 0x701a, async () => exec(bob, await settleOf(lotUsd)));

  step("two auctions left running for the shelf");
  const day = 86_400_000n / 150n;
  const lot1 = await cast("Lot 1, Bell Bronze");
  const lot2 = await cast("Lot 2, Speculum");
  await exec(bob, await auctionCall(thru, lot1, { currency: "THRUSD", reserve: toRaw("5", "THRUSD"), stepBps: 500, durationSlots: 2n * day, payout: usdOf(bob) }));
  await exec(bob, await auctionCall(thru, lot2, { currency: "THRU", reserve: toRaw("0.000002", "THRU"), stepBps: 1000, durationSlots: day, payout: bob.address }));
  await bid(alice, lot1, toRaw("5", "THRUSD"));
  console.log("  Lot 1 in THRUSD for two days (alice leads at 5), Lot 2 in THRU for a day");

  console.log("\nall auction checks passed");
}

main().catch((err) => {
  console.error(`\n${err instanceof Error ? err.message : err}`);
  process.exit(1);
});
