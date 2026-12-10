/**
 * Auctions on betanet, through the same call builders the site uses: a THRU
 * and a THRUSD auction run side by side, bids outbid and refunded, the
 * reverts that should happen, settlement with fee and royalty, and the
 * attacks a hostile bidder or collection could try: closing the account a bid
 * came from, and pulling the piece out of a live auction or a listing.
 *
 *   npm run auctions
 */
import { randomBytes } from "node:crypto";

import {
  buildTokenInstructionBytes,
  createInitializeAccountInstruction,
  createTransferInstruction,
  deriveTokenAccountAddress,
  parseTokenAccountData,
} from "@thru/programs/token";
import { decodeAddress } from "@thru/sdk/helpers";

import { decodeNft, decodeNftMint } from "../src/chain/accounts";
import { feeFor } from "../src/chain/amount";
import { collectionProfileAddress, marketConfigAddress, nftAddress, nftMintAddress, seed32, vaultAddress } from "../src/chain/addresses";
import { nftInitializeMintIx, nftMintToIx, nftTransferIx, setCollectionIx } from "../src/chain/instructions";
import { plateUri } from "../src/chain/metadata";
import { PROGRAM, type Currency } from "../src/chain/network";
import type { WalletCall } from "../src/wallet/submit";
import {
  auctionCall,
  bidPlan,
  cancelAuctionCall,
  listCall,
  openUsdAccountCall,
  readAuction,
  readConfig,
  readListing,
  readRoyalty,
  settlePlan,
  withdrawCall,
  type PieceRef,
  type Plan,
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

const execPlan = async (who: Keys, plan: Plan, mint: string) => {
  for (const open of plan.opens) await exec(who, openUsdAccountCall(thru, open.owner, mint, open.account));
  return exec(who, plan.call);
};

/** close_account: the token account, where its native balance goes, and the owner signing for it. */
function closePayload(account: number, owner: number) {
  const out = new Uint8Array(6);
  const view = new DataView(out.buffer);
  view.setUint16(0, account, true);
  view.setUint16(2, owner, true);
  view.setUint16(4, owner, true);
  return out;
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
  await open(lotCancel, "THRU", 1n, 100, 90n);
  check((await ownerOf(lotThru.address)) !== bob.address, "the auction holds the piece");
  console.log("  Lot A in THRU from 1000 raw, Lot B in THRUSD from 2, Lot C in THRU");

  const bid = async (who: Keys, piece: PieceRef, amount: bigint, from = usdOf(who)) => {
    const a = (await readAuction(thru, piece.address))!;
    return execPlan(who, await bidPlan(thru, who.address, piece, a, amount, vault, config, from), config.usdMint);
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

  step("attack: close the account a bid came from, so it cannot be refunded");
  const lotX = await cast("Lot X");
  await open(lotX, "THRUSD", 1_000_000n, 500, 90n);
  const spareSeed = randomBytes(32);
  const spare = deriveTokenAccountAddress(thru, alice.address, config.usdMint, PROGRAM.token, spareSeed).address;
  await send(alice, {
    program: PROGRAM.token,
    readWrite: [spare],
    readOnly: [config.usdMint],
    stateUnits: 1,
    data: async (_, byBytes) =>
      createInitializeAccountInstruction({
        tokenAccountBytes: decodeAddress(spare),
        mintAccountBytes: decodeAddress(config.usdMint),
        ownerAccountBytes: decodeAddress(alice.address),
        seedBytes: spareSeed,
        stateProof: await creationProof(spare),
      })({ getAccountIndex: byBytes }),
  });
  await send(alice, {
    program: PROGRAM.token,
    readWrite: [usdOf(alice), spare],
    data: (_, byBytes) =>
      createTransferInstruction({
        sourceAccountBytes: decodeAddress(usdOf(alice)),
        destinationAccountBytes: decodeAddress(spare),
        amount: 1_000_000n,
      })({ getAccountIndex: byBytes }),
  });
  await bid(alice, lotX, 1_000_000n, spare);
  await send(alice, {
    program: PROGRAM.token,
    readWrite: [spare, alice.address],
    data: (_, byBytes) =>
      buildTokenInstructionBytes("close_account", closePayload(byBytes(decodeAddress(spare)), byBytes(decodeAddress(alice.address)))),
  });
  // A closed token account stays behind zeroed, so it no longer reads as a token account.
  const isTokenAccount = async (address: string) => (await accountData(address))?.[0] === 2;
  for (let i = 0; i < 10 && (await isTokenAccount(spare)); i++) await sleep(1_000);
  check(!(await isTokenAccount(spare)), "alice closed the account her bid came from");
  const aliceBack = await usdBalance(alice);
  await bid(admin, lotX, 1_050_000n);
  check((await usdBalance(alice)) - aliceBack === 1_000_000n, "admin could still outbid; alice got her 1 THRUSD on her main account");

  step("attack: the collection takes the piece back out of a live auction");
  const lotY = await cast("Lot Y");
  await open(lotY, "THRU", 1_000n, 1000, 90n);
  await bid(admin, lotY, 1_000n);
  await send(alice, {
    program: PROGRAM.nft,
    readWrite: [lotY.address, alice.address, mint],
    data: (at) => nftTransferIx(at, { nft: lotY.address, to: alice.address, mint }),
  });
  check((await ownerOf(lotY.address)) === alice.address, "the mint authority pulled Lot Y out of its auction");

  step("a listing whose piece was taken can still be withdrawn");
  const lotZ = await cast("Lot Z");
  await exec(bob, await listCall(thru, lotZ, 5_000n, "THRU", bob.address));
  await send(alice, {
    program: PROGRAM.nft,
    readWrite: [lotZ.address, alice.address, mint],
    data: (at) => nftTransferIx(at, { nft: lotZ.address, to: alice.address, mint }),
  });
  await exec(bob, withdrawCall(bob.address, lotZ));
  check((await readListing(thru, lotZ.address))?.open === false, "bob closed the empty listing");

  step("settling");
  const royalty = await readRoyalty(thru, mint);
  const settleOf = async (piece: PieceRef) => settlePlan(thru, piece, (await readAuction(thru, piece.address))!, config, royalty, vault);
  await reverts("settle while bidding runs", 0x701c, async () => execPlan(alice, await settleOf(lotThru), config.usdMint));

  let last = 0n;
  for (const p of [lotThru, lotUsd, lotX, lotY]) {
    const end = (await readAuction(thru, p.address))!.endSlot;
    if (end > last) last = end;
  }
  process.stdout.write(`  waiting for slot ${last}`);
  while ((await height()) <= last + 2n) {
    await sleep(3_000);
    process.stdout.write(".");
  }
  console.log();

  await reverts("bid after the close", 0x701b, () => bid(alice, lotThru, 5_000n));

  const bobThru = await balance(bob.address);
  await execPlan(alice, await settleOf(lotThru), config.usdMint);
  check((await ownerOf(lotThru.address)) === admin.address, "Lot A delivered to admin");
  const net = (p: bigint) => p - feeFor(p, config.feeBps) - feeFor(p, ROYALTY_BPS);
  check((await balance(bob.address)) - bobThru === net(1_100n), `bob received ${net(1_100n)} raw THRU after fee and royalty`);

  const [bobUsd, aliceUsd2] = [await usdBalance(bob), await usdBalance(alice)];
  await execPlan(bob, await settleOf(lotUsd), config.usdMint);
  check((await ownerOf(lotUsd.address)) === admin.address, "Lot B delivered to admin");
  check((await usdBalance(bob)) - bobUsd === net(2_100_000n), "bob received his THRUSD less fee and royalty");
  check((await usdBalance(alice)) - aliceUsd2 === feeFor(2_100_000n, ROYALTY_BPS), "alice received the 5% royalty");
  await reverts("settle twice", 0x701a, async () => execPlan(bob, await settleOf(lotUsd), config.usdMint));

  const adminThru = await balance(admin.address);
  await execPlan(bob, await settleOf(lotY), config.usdMint);
  check((await balance(admin.address)) - adminThru === 1_000n, "with the piece gone, settling refunded admin in full");
  check((await readAuction(thru, lotY.address))?.open === false, "Lot Y auction closed");
  await execPlan(bob, await settleOf(lotX), config.usdMint);
  check((await ownerOf(lotX.address)) === admin.address, "Lot X delivered to admin");

  console.log("\nall auction checks passed");
}

main().catch((err) => {
  console.error(`\n${err instanceof Error ? err.message : err}`);
  process.exit(1);
});
