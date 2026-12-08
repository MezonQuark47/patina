/**
 * Program v2 on betanet: vault, collection royalties, and escrowed offers.
 * Run scripts/e2e.ts first; this builds on the accounts and pieces it leaves.
 *
 *   npx tsx --env-file=.env.local scripts/offers.ts
 */
import { randomBytes } from "node:crypto";

import { createInitializeAccountInstruction, deriveTokenAccountAddress, parseTokenAccountData } from "@thru/programs/token";
import { decodeAddress } from "@thru/sdk/helpers";

import { decodeCollection, decodeConfig, decodeListing, decodeNft, decodeNftMint, decodeOffer } from "../src/chain/accounts";
import { feeFor } from "../src/chain/amount";
import {
  collectionProfileAddress,
  listingAddress,
  marketConfigAddress,
  nftAddress,
  nftMintAddress,
  offerAddress,
  vaultAddress,
} from "../src/chain/addresses";
import {
  acceptOfferIx,
  buyIx,
  cancelOfferIx,
  initVaultIx,
  listIx,
  makeOfferIx,
  nftInitializeMintIx,
  nftMintToIx,
  setCollectionIx,
} from "../src/chain/instructions";
import { PROGRAM, type Currency } from "../src/chain/network";
import { accountData, balance, check, creationProof, ensureAccount, key, send, step, thru, withRetry } from "./lib";

type Kp = Awaited<ReturnType<typeof key>>;

const tokenBalance = async (address: string) => parseTokenAccountData(await withRetry(() => thru.accounts.get(address))).amount;

async function expectRevert(label: string, run: () => Promise<unknown>, code: number) {
  try {
    await run();
  } catch (err) {
    const hex = `0x${code.toString(16)}`;
    check(String(err).includes(hex), `${label} reverted with ${hex}, got: ${err}`);
    console.log(`  reverted as expected (${label}, ${hex})`);
    return;
  }
  throw new Error(`${label} should have reverted`);
}

async function main() {
  const admin = await key("admin");
  const alice = await key("alice");
  const bob = await key("bob");
  for (const kp of [admin, alice, bob]) await ensureAccount(kp);

  const config = marketConfigAddress();
  const cfg = decodeConfig((await accountData(config)) ?? new Uint8Array());
  check(cfg, "market config exists (run e2e.ts first)");
  const usdOf = (owner: string) => deriveTokenAccountAddress(thru, owner, cfg.usdMint, PROGRAM.token).address;
  const usd = { admin: usdOf(admin.address), alice: usdOf(alice.address), bob: usdOf(bob.address) };

  step("vault");
  const vault = vaultAddress();
  const vaultUsd = usdOf(vault);
  if ((await accountData(vaultUsd)) === null) {
    const proof = await creationProof(vaultUsd);
    await send(admin, {
      program: PROGRAM.token,
      readWrite: [vaultUsd],
      readOnly: [cfg.usdMint, vault],
      stateUnits: 1,
      data: (_, byBytes) =>
        createInitializeAccountInstruction({
          tokenAccountBytes: decodeAddress(vaultUsd),
          mintAccountBytes: decodeAddress(cfg.usdMint),
          ownerAccountBytes: decodeAddress(vault),
          seedBytes: new Uint8Array(32),
          stateProof: proof,
        })({ getAccountIndex: byBytes }),
    });
  }
  const vaultExists = (await accountData(vault)) !== null;
  const vaultProof = vaultExists ? undefined : await creationProof(vault);
  await send(admin, {
    program: PROGRAM.market,
    readWrite: [vault],
    readOnly: [config, vaultUsd],
    stateUnits: vaultExists ? 0 : 1,
    data: (at) => initVaultIx(at, { config, vault, vaultUsd, proof: vaultProof }),
  });
  const vaultAcc = await withRetry(() => thru.accounts.get(vault));
  check(vaultAcc.meta?.flags.isNativeReceiver, "vault accepts native THRU");
  console.log(`  vault ${vault}\n  vault THRUSD ${vaultUsd}`);

  step("collection with a 5% royalty");
  const seed = randomBytes(32);
  const mint = nftMintAddress(seed);
  await send(alice, {
    program: PROGRAM.nft,
    readWrite: [mint],
    stateUnits: 1,
    data: async (at) => nftInitializeMintIx(at, { mint, authority: alice.address, seed, proof: await creationProof(mint) }),
  });

  const mintPiece = async (to: Kp) => {
    const state = decodeNftMint((await accountData(mint))!)!;
    const nft = nftAddress(mint, state.nextId);
    await send(alice, {
      program: PROGRAM.nft,
      readWrite: [mint, nft, to.address],
      stateUnits: 1,
      data: async (at) =>
        nftMintToIx(at, { mint, nft, owner: to.address, uri: `patina:plate/${randomBytes(12).toString("hex")}?n=Offer+test&c=E2E`, flags: 3n, proof: await creationProof(nft) }),
    });
    return nft;
  };
  const piece = { a: await mintPiece(bob), b: await mintPiece(bob), c: await mintPiece(alice) };

  const profile = collectionProfileAddress(mint);
  const setProfile = (bps: number, by: Kp) =>
    send(by, {
      program: PROGRAM.market,
      readWrite: [profile],
      readOnly: [config, mint, usd.alice],
      stateUnits: 1,
      data: async (at) =>
        setCollectionIx(at, {
          config,
          collection: profile,
          mint,
          creatorUsd: usd.alice,
          royaltyBps: bps,
          creator: alice.address,
          name: "Offer Bench",
          proof: (await accountData(profile)) === null ? await creationProof(profile) : undefined,
        }),
    });
  await expectRevert("bob setting alice's royalty", () => setProfile(500, bob), 0x7007);
  await expectRevert("royalty above 10%", () => setProfile(1500, alice), 0x7013);
  await setProfile(500, alice);
  const prof = decodeCollection((await accountData(profile))!);
  check(prof && prof.royaltyBps === 500 && prof.name === "Offer Bench" && prof.creatorUsd === usd.alice, "profile written");

  const holderOf = async (nft: string) => decodeNft((await accountData(nft))!)!.owner;

  step("buy pays the royalty");
  const listingA = listingAddress(piece.a);
  await send(bob, {
    program: PROGRAM.market,
    readWrite: [listingA, piece.a, mint],
    readOnly: [config, PROGRAM.nft],
    stateUnits: 1,
    data: async (at) =>
      listIx(at, { currency: "THRU", config, listing: listingA, nft: piece.a, mint, payout: bob.address, price: 1_200n, proof: await creationProof(listingA) }),
  });
  const buyA = (royalty: string) =>
    send(alice, {
      program: PROGRAM.market,
      readWrite: [listingA, piece.a, mint, alice.address, bob.address, admin.address, royalty],
      readOnly: [config, PROGRAM.nft, PROGRAM.eoa, profile],
      data: (at) =>
        buyIx(at, {
          currency: "THRU",
          config,
          listing: listingA,
          nft: piece.a,
          mint,
          buyer: alice.address,
          payFrom: alice.address,
          payout: bob.address,
          treasury: admin.address,
          payProgram: PROGRAM.eoa,
          collection: profile,
          royalty,
          price: 1_200n,
        }),
    });
  await expectRevert("royalty sent elsewhere", () => buyA(admin.address), 0x7013);
  const before = { alice: await balance(alice.address), bob: await balance(bob.address), admin: await balance(admin.address) };
  await buyA(alice.address);
  const fee = feeFor(1_200n, cfg.feeBps);
  const royalty = feeFor(1_200n, 500);
  check((await balance(bob.address)) - before.bob === 1_200n - fee - royalty, "seller got price minus fee and royalty");
  check((await balance(admin.address)) - before.admin === fee, "treasury got the fee");
  check(before.alice - (await balance(alice.address)) === 1_200n - royalty, "buyer paid, then received the royalty as creator");
  check((await holderOf(piece.a)) === alice.address, "alice holds piece a");

  const offerOn = async (p: {
    buyer: Kp;
    nft: string;
    currency: Currency;
    price: bigint;
    expirySlot?: bigint;
  }) => {
    const offer = offerAddress(p.nft, p.buyer.address);
    const usdPay = p.currency === "THRUSD";
    const payFrom = usdPay ? usdOf(p.buyer.address) : p.buyer.address;
    const escrow = usdPay ? vaultUsd : vault;
    const exists = (await accountData(offer)) !== null;
    return send(p.buyer, {
      program: PROGRAM.market,
      readWrite: [offer, payFrom, escrow, vault],
      readOnly: [config, p.nft, mint, usdPay ? PROGRAM.token : PROGRAM.eoa],
      stateUnits: exists ? 0 : 1,
      data: async (at) =>
        makeOfferIx(at, {
          currency: p.currency,
          config,
          offer,
          nft: p.nft,
          mint,
          buyer: p.buyer.address,
          payFrom,
          payProgram: usdPay ? PROGRAM.token : PROGRAM.eoa,
          vault,
          escrow,
          price: p.price,
          expirySlot: p.expirySlot ?? 0n,
          proof: exists ? undefined : await creationProof(offer),
        }),
    });
  };

  const accept = async (p: { seller: Kp; nft: string; buyer: string; currency: Currency; price: bigint }) => {
    const usdPay = p.currency === "THRUSD";
    const payout = usdPay ? usdOf(p.seller.address) : p.seller.address;
    const treasury = usdPay ? cfg.treasuryUsd : cfg.treasury;
    const royaltyTo = usdPay ? usd.alice : alice.address;
    // The program reads the listing only when the piece sits in one.
    const listingData = await accountData(listingAddress(p.nft));
    const listing = listingData && decodeListing(listingData)?.open ? listingAddress(p.nft) : p.seller.address;
    return send(p.seller, {
      program: PROGRAM.market,
      readWrite: [offerAddress(p.nft, p.buyer), p.nft, mint, p.seller.address, listing, p.buyer, vault, usdPay ? vaultUsd : vault, payout, treasury, royaltyTo],
      readOnly: [config, PROGRAM.nft, PROGRAM.token, profile],
      data: (at) =>
        acceptOfferIx(at, {
          config,
          offer: offerAddress(p.nft, p.buyer),
          nft: p.nft,
          mint,
          seller: p.seller.address,
          listing,
          buyer: p.buyer,
          vault,
          escrow: usdPay ? vaultUsd : vault,
          payout,
          treasury,
          collection: profile,
          royalty: royaltyTo,
          price: p.price,
        }),
    });
  };

  step("THRUSD offer on an unlisted piece, accepted");
  const height = (await withRetry(() => thru.blocks.getBlockHeight())).finalized;
  await expectRevert("offer that already expired", () => offerOn({ buyer: alice, nft: piece.b, currency: "THRUSD", price: 2_000_000n, expirySlot: height - 10n }), 0x7017);
  const usdBefore = { alice: await tokenBalance(usd.alice), bob: await tokenBalance(usd.bob), admin: await tokenBalance(cfg.treasuryUsd), vault: await tokenBalance(vaultUsd) };
  await offerOn({ buyer: alice, nft: piece.b, currency: "THRUSD", price: 2_000_000n, expirySlot: height + 200_000n });
  check((await tokenBalance(vaultUsd)) - usdBefore.vault === 2_000_000n, "vault holds the offer");
  check(decodeOffer((await accountData(offerAddress(piece.b, alice.address)))!)?.open, "offer open");
  await expectRevert("accepting at a different price", () => accept({ seller: bob, nft: piece.b, buyer: alice.address, currency: "THRUSD", price: 1_000_000n }), 0x700d);
  await expectRevert("someone else accepting", () => accept({ seller: admin, nft: piece.b, buyer: alice.address, currency: "THRUSD", price: 2_000_000n }), 0x7007);
  await accept({ seller: bob, nft: piece.b, buyer: alice.address, currency: "THRUSD", price: 2_000_000n });
  const usdFee = feeFor(2_000_000n, cfg.feeBps);
  const usdRoyalty = feeFor(2_000_000n, 500);
  check((await holderOf(piece.b)) === alice.address, "alice holds piece b");
  check((await tokenBalance(usd.bob)) - usdBefore.bob === 2_000_000n - usdFee - usdRoyalty, "seller paid from the vault");
  check((await tokenBalance(cfg.treasuryUsd)) - usdBefore.admin === usdFee, "treasury paid from the vault");
  check(usdBefore.alice - (await tokenBalance(usd.alice)) === 2_000_000n - usdRoyalty, "alice paid the offer, got the royalty back");
  check((await tokenBalance(vaultUsd)) === usdBefore.vault, "vault is square again");
  check(!decodeOffer((await accountData(offerAddress(piece.b, alice.address)))!)?.open, "offer closed");

  step("THRU offer, withdrawn");
  const thruBefore = await balance(bob.address);
  await offerOn({ buyer: bob, nft: piece.c, currency: "THRU", price: 500n });
  check(thruBefore - (await balance(bob.address)) === 500n, "bob's THRU moved into the vault");
  await expectRevert("second open offer from the same buyer", () => offerOn({ buyer: bob, nft: piece.c, currency: "THRU", price: 600n }), 0x7018);
  const withdraw = (by: Kp) =>
    send(by, {
      program: PROGRAM.market,
      readWrite: [offerAddress(piece.c, bob.address), vault, bob.address],
      readOnly: [config, PROGRAM.token],
      data: (at) => cancelOfferIx(at, { config, offer: offerAddress(piece.c, bob.address), vault, escrow: vault, refund: bob.address }),
    });
  await expectRevert("alice withdrawing bob's offer", () => withdraw(alice), 0x7007);
  await withdraw(bob);
  check((await balance(bob.address)) === thruBefore, "bob got his THRU back");

  step("offer on a listed piece, accepted out of the listing");
  const listingB = listingAddress(piece.b);
  await send(alice, {
    program: PROGRAM.market,
    readWrite: [listingB, piece.b, mint],
    readOnly: [config, PROGRAM.nft, usd.alice],
    stateUnits: 1,
    data: async (at) =>
      listIx(at, { currency: "THRUSD", config, listing: listingB, nft: piece.b, mint, payout: usd.alice, price: 3_000_000n, proof: await creationProof(listingB) }),
  });
  await offerOn({ buyer: bob, nft: piece.b, currency: "THRUSD", price: 2_500_000n });
  await accept({ seller: alice, nft: piece.b, buyer: bob.address, currency: "THRUSD", price: 2_500_000n });
  const lb = decodeListing((await accountData(listingB))!);
  check((await holderOf(piece.b)) === bob.address, "bob holds piece b");
  check(lb && !lb.open && lb.lastBuyer === bob.address && lb.lastPrice === 2_500_000n, "listing closed with the offer recorded as its sale");

  console.log("\nall v2 checks passed");
}

main().catch((err) => {
  console.error(`\n${err instanceof Error ? err.message : err}`);
  process.exit(1);
});
