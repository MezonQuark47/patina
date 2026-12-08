/**
 * End-to-end run against betanet: collection, mint, list, reprice, buy with
 * THRU, buy with THRUSD, cancel, and the reverts that should happen.
 *
 *   npx tsx --env-file=.env.local scripts/e2e.ts
 */
import { randomBytes } from "node:crypto";

import {
  createInitializeAccountInstruction,
  createInitializeMintInstruction,
  createMintToInstruction,
  deriveMintAddress,
  deriveTokenAccountAddress,
  parseTokenAccountData,
} from "@thru/programs/token";
import { decodeAddress } from "@thru/sdk/helpers";

import { decodeConfig, decodeListing, decodeNft, decodeNftMint } from "../src/chain/accounts";
import { feeFor } from "../src/chain/amount";
import { collectionProfileAddress, listingAddress, marketConfigAddress, nftAddress, nftMintAddress } from "../src/chain/addresses";
import {
  buyIx,
  cancelIx,
  configureIx,
  listIx,
  nftInitializeMintIx,
  nftMintToIx,
  repriceIx,
} from "../src/chain/instructions";
import { PROGRAM } from "../src/chain/network";
import { accountData, balance, check, creationProof, ensureAccount, key, send, step, thru, withRetry } from "./lib";

const FEE_BPS = 250;
const zeroSeed = new Uint8Array(32);

async function tokenBalance(address: string) {
  const acc = await withRetry(() => thru.accounts.get(address));
  return parseTokenAccountData(acc).amount;
}

async function ownerOf(nft: string) {
  const data = await accountData(nft);
  const decoded = data && decodeNft(data);
  check(decoded, `nft ${nft} readable`);
  return decoded.owner;
}

async function listingOf(nft: string) {
  const data = await accountData(listingAddress(nft));
  return data ? decodeListing(data) : null;
}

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

async function tokenAccountFor(payer: Awaited<ReturnType<typeof key>>, mint: string) {
  const { address } = deriveTokenAccountAddress(thru, payer.address, mint, PROGRAM.token);
  if ((await accountData(address)) === null) {
    const proof = await creationProof(address);
    await send(payer, {
      program: PROGRAM.token,
      readWrite: [address],
      readOnly: [mint],
      stateUnits: 1,
      data: (_, byBytes) =>
        createInitializeAccountInstruction({
          tokenAccountBytes: decodeAddress(address),
          mintAccountBytes: decodeAddress(mint),
          ownerAccountBytes: decodeAddress(payer.address),
          seedBytes: zeroSeed,
          stateProof: proof,
        })({ getAccountIndex: byBytes }),
    });
  }
  return address;
}

async function main() {
  const admin = await key("admin");
  const alice = await key("alice");
  const bob = await key("bob");

  step("accounts");
  for (const kp of [admin, alice, bob]) await ensureAccount(kp);
  console.log(`  admin ${admin.address}\n  alice ${alice.address}\n  bob   ${bob.address}`);

  const bobThru = await balance(bob.address);
  check(bobThru >= 4_000n, `bob needs at least 4000 raw THRU for the THRU sale, has ${bobThru}`);

  step("usd mint");
  let usdMint = process.env.NEXT_PUBLIC_THRUSD_MINT ?? "";
  if (!usdMint) {
    const seedHex = Buffer.from("patina.test.usd".padEnd(32, "\0")).toString("hex");
    usdMint = deriveMintAddress(thru, admin.address, seedHex, PROGRAM.token).address;
    if ((await accountData(usdMint)) === null) {
      const proof = await creationProof(usdMint);
      await send(admin, {
        program: PROGRAM.token,
        readWrite: [usdMint],
        stateUnits: 1,
        data: (_, byBytes) =>
          createInitializeMintInstruction({
            mintAccountBytes: decodeAddress(usdMint),
            decimals: 6,
            mintAuthorityBytes: decodeAddress(admin.address),
            ticker: "PUSD",
            seedHex,
            stateProof: proof,
          })({ getAccountIndex: byBytes }),
      });
    }
    console.log(`  test mint ${usdMint} (set NEXT_PUBLIC_THRUSD_MINT to use the real one)`);
  }
  const usd = {
    admin: await tokenAccountFor(admin, usdMint),
    alice: await tokenAccountFor(alice, usdMint),
    bob: await tokenAccountFor(bob, usdMint),
  };
  if (!process.env.NEXT_PUBLIC_THRUSD_MINT && (await tokenBalance(usd.bob)) < 10_000_000n) {
    await send(admin, {
      program: PROGRAM.token,
      readWrite: [usdMint, usd.bob],
      data: (_, byBytes) =>
        createMintToInstruction({
          mintAccountBytes: decodeAddress(usdMint),
          destinationAccountBytes: decodeAddress(usd.bob),
          authorityAccountBytes: decodeAddress(admin.address),
          amount: 50_000_000n,
        })({ getAccountIndex: byBytes }),
    });
  }
  console.log(`  bob holds ${await tokenBalance(usd.bob)} raw USD`);

  step("market config");
  const config = marketConfigAddress();
  const fresh = (await accountData(config)) === null;
  const configProof = fresh ? await creationProof(config) : undefined;
  await send(admin, {
    program: PROGRAM.market,
    readWrite: [config],
    stateUnits: fresh ? 1 : 0,
    data: (at) =>
      configureIx(at, {
        config,
        feeBps: FEE_BPS,
        treasury: admin.address,
        treasuryUsd: usd.admin,
        usdMint,
        proof: configProof,
      }),
  });
  const cfg = decodeConfig((await accountData(config))!);
  check(cfg && cfg.feeBps === FEE_BPS && cfg.usdMint === usdMint, "config written");
  console.log(`  config ${config} fee ${cfg.feeBps}bps admin ${cfg.admin}`);

  step("collection");
  const collectionSeed = randomBytes(32);
  const mint = nftMintAddress(collectionSeed);
  const mintProof = await creationProof(mint);
  await send(alice, {
    program: PROGRAM.nft,
    readWrite: [mint],
    stateUnits: 1,
    data: (at) => nftInitializeMintIx(at, { mint, authority: alice.address, seed: collectionSeed, proof: mintProof }),
  });
  const mintState = decodeNftMint((await accountData(mint))!);
  check(mintState && mintState.authority === alice.address, "collection created with alice as authority");
  console.log(`  collection ${mint}`);

  const nfts: string[] = [];
  for (let i = 0; i < 2; i++) {
    const state = decodeNftMint((await accountData(mint))!)!;
    const nft = nftAddress(mint, state.nextId);
    const proof = await creationProof(nft);
    await send(alice, {
      program: PROGRAM.nft,
      readWrite: [mint, nft, alice.address],
      stateUnits: 1,
      data: (at) =>
        nftMintToIx(at, {
          mint,
          nft,
          owner: alice.address,
          uri: `https://patina.local/meta/${mint}/${state.nextId}.json`,
          flags: 3n,
          proof,
        }),
    });
    check((await ownerOf(nft)) === alice.address, `nft #${state.nextId} minted to alice`);
    nfts.push(nft);
  }
  console.log(`  minted ${nfts.join(", ")}`);
  const [first, second] = nfts;

  const listAccounts = (nft: string, payout: string) => ({
    readWrite: [listingAddress(nft), nft, mint],
    readOnly: [config, PROGRAM.nft, payout],
  });

  step("list #0 for THRU");
  const listing0 = listingAddress(first);
  const proof0 = await creationProof(listing0);
  await send(alice, {
    program: PROGRAM.market,
    ...listAccounts(first, alice.address),
    stateUnits: 1,
    data: (at) =>
      listIx(at, { currency: "THRU", config, listing: listing0, nft: first, mint, payout: alice.address, price: 2_000n, proof: proof0 }),
  });
  let l0 = await listingOf(first);
  check(l0?.open && l0.price === 2_000n && l0.seller === alice.address, "listing open at 2000");
  check((await ownerOf(first)) === listing0, "listing holds the nft");

  step("reprice #0");
  await send(alice, {
    program: PROGRAM.market,
    readWrite: [listing0],
    readOnly: [config, alice.address],
    data: (at) => repriceIx(at, { currency: "THRU", config, listing: listing0, payout: alice.address, price: 1_600n }),
  });
  l0 = await listingOf(first);
  check(l0?.price === 1_600n, "price is now 1600");

  const buyThru = (buyer: typeof bob, price: bigint) =>
    send(buyer, {
      program: PROGRAM.market,
      readWrite: [listing0, first, mint, buyer.address, alice.address, admin.address],
      readOnly: [config, PROGRAM.nft, PROGRAM.eoa, collectionProfileAddress(mint)],
      data: (at) =>
        buyIx(at, {
          currency: "THRU",
          config,
          listing: listing0,
          nft: first,
          mint,
          buyer: buyer.address,
          payFrom: buyer.address,
          payout: alice.address,
          treasury: admin.address,
          payProgram: PROGRAM.eoa,
          collection: collectionProfileAddress(mint),
          royalty: admin.address,
          price,
        }),
    });

  step("reverts");
  await expectRevert("stale price", () => buyThru(bob, 2_000n), 0x700d);
  await expectRevert("seller buying own listing", () => buyThru(alice, 1_600n), 0x700e);

  step("buy #0 with THRU");
  const before = { alice: await balance(alice.address), admin: await balance(admin.address), bob: await balance(bob.address) };
  const sold = await buyThru(bob, 1_600n);
  const fee = feeFor(1_600n, FEE_BPS);
  const after = { alice: await balance(alice.address), admin: await balance(admin.address), bob: await balance(bob.address) };
  check((await ownerOf(first)) === bob.address, "bob owns #0");
  check(after.alice - before.alice === 1_600n - fee, `alice got ${after.alice - before.alice}, expected ${1_600n - fee}`);
  check(after.admin - before.admin === fee, `treasury got ${after.admin - before.admin}, expected ${fee}`);
  check(before.bob - after.bob === 1_600n, `bob paid ${before.bob - after.bob}`);
  l0 = await listingOf(first);
  check(l0 && !l0.open && l0.lastBuyer === bob.address && l0.sales === 1n, "listing closed with sale recorded");
  console.log(`  ${sold.signature} (${sold.computeUnits} CU, ${sold.events.length} event)`);

  step("list #1 for THRUSD and buy");
  const listing1 = listingAddress(second);
  const price1 = 5_000_000n;
  const proof1 = await creationProof(listing1);
  await send(alice, {
    program: PROGRAM.market,
    ...listAccounts(second, usd.alice),
    stateUnits: 1,
    data: (at) =>
      listIx(at, { currency: "THRUSD", config, listing: listing1, nft: second, mint, payout: usd.alice, price: price1, proof: proof1 }),
  });
  const usdBefore = { alice: await tokenBalance(usd.alice), admin: await tokenBalance(usd.admin), bob: await tokenBalance(usd.bob) };
  await send(bob, {
    program: PROGRAM.market,
    readWrite: [listing1, second, mint, bob.address, usd.bob, usd.alice, usd.admin],
    readOnly: [config, PROGRAM.nft, PROGRAM.token, collectionProfileAddress(mint)],
    data: (at) =>
      buyIx(at, {
        currency: "THRUSD",
        config,
        listing: listing1,
        nft: second,
        mint,
        buyer: bob.address,
        payFrom: usd.bob,
        payout: usd.alice,
        treasury: usd.admin,
        payProgram: PROGRAM.token,
        collection: collectionProfileAddress(mint),
        royalty: usd.admin,
        price: price1,
      }),
  });
  const usdFee = feeFor(price1, FEE_BPS);
  check((await ownerOf(second)) === bob.address, "bob owns #1");
  check((await tokenBalance(usd.alice)) - usdBefore.alice === price1 - usdFee, "alice got THRUSD minus fee");
  check((await tokenBalance(usd.admin)) - usdBefore.admin === usdFee, "treasury got THRUSD fee");
  check(usdBefore.bob - (await tokenBalance(usd.bob)) === price1, "bob paid THRUSD");

  step("relist #0 then cancel");
  await send(bob, {
    program: PROGRAM.market,
    readWrite: [listing0, first, mint],
    readOnly: [config, PROGRAM.nft, bob.address],
    data: (at) =>
      listIx(at, { currency: "THRU", config, listing: listing0, nft: first, mint, payout: bob.address, price: 3_000n }),
  });
  check((await ownerOf(first)) === listing0, "listing holds #0 again (account reused)");
  await expectRevert(
    "cancel by non-seller",
    () =>
      send(alice, {
        program: PROGRAM.market,
        readWrite: [listing0, first, mint, bob.address],
        readOnly: [PROGRAM.nft],
        data: (at) => cancelIx(at, { listing: listing0, nft: first, mint, seller: bob.address }),
      }),
    0x7007,
  );
  await send(bob, {
    program: PROGRAM.market,
    readWrite: [listing0, first, mint, bob.address],
    readOnly: [PROGRAM.nft],
    data: (at) => cancelIx(at, { listing: listing0, nft: first, mint, seller: bob.address }),
  });
  check((await ownerOf(first)) === bob.address, "cancel returned #0 to bob");
  check((await listingOf(first))?.open === false, "listing closed after cancel");

  console.log("\nall checks passed");
}

main().catch((err) => {
  console.error(`\n${err instanceof Error ? err.message : err}`);
  process.exit(1);
});
