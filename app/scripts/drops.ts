/**
 * Drops on betanet, through the same call builders the site uses: an
 * allowlist phase with a per-wallet limit, the public sale, selling out and
 * handing the mint authority back, then a free open edition that runs out of
 * time. Each reverts where it should.
 *
 *   npm run drops
 *   npm run drops -- --from edition     start at a later section (guards, allowlist, public, edition, attacks)
 */
import { randomBytes } from "node:crypto";

import { deriveTokenAccountAddress, parseTokenAccountData } from "@thru/programs/token";

import { decodeNft, decodeNftMint, dropUri } from "../src/chain/accounts";
import {
  allowlistAddress,
  collectionProfileAddress,
  dropAddress,
  marketConfigAddress,
  mintReceiptAddress,
  nftAddress,
  nftMintAddress,
  seed32,
} from "../src/chain/addresses";
import { closeDropIx, mintDropIx, nftInitializeMintIx, nftMintToIx, setCollectionIx, type DropTerms, type MintDropParams } from "../src/chain/instructions";
import { plateTemplate } from "../src/chain/metadata";
import { PROGRAM } from "../src/chain/network";
import type { WalletCall } from "../src/wallet/submit";
import {
  allowlistCalls,
  closeDropCall,
  dropCall,
  infoCall,
  mintCall,
  readAllowlist,
  readConfig,
  readDrop,
  readInfo,
  type MintPhase,
} from "../src/wallet/trade";
import { accountData, check, creationProof, key, send, step, thru, withRetry } from "./lib";

type Keys = Awaited<ReturnType<typeof key>>;

const COLLECTION = "Low Tide";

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

async function revertsAny(label: string, run: () => Promise<unknown>) {
  try {
    await run();
  } catch (err) {
    console.log(`  reverted as expected (${label}: ${String(err).match(/userError=0x[0-9a-f]+|vmError=-?\d+/)?.[0] ?? "rejected"})`);
    return;
  }
  throw new Error(`${label} should have reverted`);
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));
const height = async () => BigInt((await withRetry(() => thru.blocks.getBlockHeight())).finalized);
const authorityOf = async (mint: string) => decodeNftMint((await accountData(mint))!)!.authority;

async function waitFor(slot: bigint) {
  while ((await height()) <= slot) await sleep(1_500);
}

const SECTIONS = ["guards", "allowlist", "public", "edition", "attacks"];
const from = SECTIONS.indexOf(process.argv[process.argv.indexOf("--from") + 1] ?? "");
const runs = (section: string) => process.argv.indexOf("--from") === -1 || SECTIONS.indexOf(section) >= from;

async function main() {
  const alice = await key("alice");
  const bob = await key("bob");
  const admin = await key("admin");
  const config = await readConfig(thru);
  check(config, "market config");
  const usdOf = (who: Keys) => deriveTokenAccountAddress(thru, who.address, config.usdMint, PROGRAM.token).address;
  const usdBalance = async (address: string) => parseTokenAccountData(await withRetry(() => thru.accounts.get(address))).amount;

  step(`${COLLECTION} (alice creates and names it)`);
  const seed = seed32("patina.drops.low-tide");
  const mint = nftMintAddress(seed);
  if ((await accountData(mint)) === null) {
    await send(alice, {
      program: PROGRAM.nft,
      readWrite: [mint],
      stateUnits: 1,
      data: async (at) => nftInitializeMintIx(at, { mint, authority: alice.address, seed, proof: await creationProof(mint) }),
    });
  }
  const drop = dropAddress(mint);
  const leftOpen = await readDrop(thru, mint);
  if (leftOpen?.open) {
    await exec(alice, closeDropCall({ mint, name: COLLECTION }));
    console.log("  closed the drop an earlier run left open");
  }
  check((await authorityOf(mint)) === alice.address, "alice holds the mint authority");

  const profile = collectionProfileAddress(mint);
  const hasProfile = (await accountData(profile)) !== null;
  await send(alice, {
    program: PROGRAM.market,
    readWrite: [profile],
    readOnly: [marketConfigAddress(), mint, usdOf(alice), drop],
    stateUnits: hasProfile ? 0 : 1,
    data: async (at) =>
      setCollectionIx(at, {
        config: marketConfigAddress(),
        collection: profile,
        mint,
        creatorUsd: usdOf(alice),
        royaltyBps: 500,
        creator: alice.address,
        name: COLLECTION,
        proof: hasProfile ? undefined : await creationProof(profile),
      }),
  });

  const coll = { mint, name: COLLECTION };
  const usdPayout = usdOf(alice);
  const terms = (t: Partial<DropTerms>): DropTerms => ({
    currency: "THRUSD",
    price: 2_000_000n,
    allowPrice: 1_000_000n,
    startSlot: 0n,
    publicSlot: 0n,
    endSlot: 0n,
    supply: 5n,
    walletLimit: 2,
    uri: plateTemplate(randomBytes(10).toString("hex"), COLLECTION, COLLECTION, true),
    ...t,
  });
  const mintAs = async (who: Keys, phase: MintPhase, allowPos = 0) => {
    const d = await readDrop(thru, mint);
    check(d, "drop exists");
    const call = await mintCall(thru, who.address, { ...d, name: COLLECTION }, phase, config, d.currency === "THRUSD" ? usdOf(who) : null, allowPos);
    const nft = call.readWrite[2];
    await exec(who, call);
    return nft;
  };

  if (runs("guards")) {
    step("who may open a drop, and on what terms");
    const now = await height();
    await reverts("someone else opening a drop", 0x7007, async () =>
      exec(bob, await dropCall(thru, coll, terms({ startSlot: now, publicSlot: now }), bob.address)),
    );
    await reverts("an open edition with no end", 0x7024, async () =>
      exec(alice, await dropCall(thru, coll, terms({ startSlot: now, publicSlot: now, supply: 0n }), usdPayout)),
    );
    await reverts("the public sale before the allowlist", 0x7024, async () =>
      exec(alice, await dropCall(thru, coll, terms({ startSlot: now + 50n, publicSlot: now }), usdPayout)),
    );
    await reverts("paying someone other than the creator", 0x7009, async () =>
      exec(alice, await dropCall(thru, coll, terms({ startSlot: now, publicSlot: now }), usdOf(bob))),
    );
  }

  let publicAt = 0n;
  if (runs("allowlist")) {
    step("allowlist phase: 1 THRUSD, at most 2 per wallet, 5 in all");
    const now = await height();
    // Long enough for the allowlist checks below to land on a slow day; the public section waits it out.
    publicAt = now + 300n;
    await exec(alice, await dropCall(thru, coll, terms({ startSlot: now, publicSlot: publicAt }), usdPayout));
    let d = await readDrop(thru, mint);
    check(d?.open && d.supply === 5n && d.minted === 0n, "drop open");
    check((await authorityOf(mint)) === drop, "the drop holds the mint authority");

    // Terms can still change before anyone mints.
    await exec(alice, await dropCall(thru, coll, terms({ startSlot: now, publicSlot: publicAt, uri: d.uri, walletLimit: 2 }), usdPayout));

    for (const call of await allowlistCalls(thru, mint, [alice.address, bob.address])) await exec(alice, call);
    const list = await readAllowlist(thru, mint);
    check(list.length === 2 && list[1] === bob.address, "allowlist saved");
    await reverts("someone else writing the allowlist", 0x7007, async () => {
      for (const call of await allowlistCalls(thru, mint, [bob.address])) await exec(bob, call);
    });

    await reverts("minting off the allowlist", 0x7028, () => mintAs(admin, "allowlist"));
    await reverts("pointing at someone else's place in the list", 0x7028, () => mintAs(admin, "allowlist", 1));
    await reverts("paying the public price early", 0x700d, () => mintAs(bob, "public", 1));

    const before = await usdBalance(usdPayout);
    const first = await mintAs(bob, "allowlist", 1);
    const piece = decodeNft((await accountData(first))!)!;
    d = await readDrop(thru, mint);
    check(piece.owner === bob.address, "bob owns the piece");
    check(piece.uri === dropUri(d!.uri, piece.id + 1n), `uri numbered: ${piece.uri}`);
    check(!piece.uri.includes("{n}"), "no placeholder left");
    check(d!.minted === 1n, "minted 1");
    const paid = (await usdBalance(usdPayout)) - before;
    check(paid === 1_000_000n - (1_000_000n * BigInt(config.feeBps)) / 10_000n, `alice paid less the fee (${paid})`);
    console.log(`  bob minted #${piece.id + 1n} for 1 THRUSD; alice got ${paid} raw`);

    await reverts("changing the terms after the first mint", 0x702a, async () =>
      exec(alice, await dropCall(thru, coll, terms({ startSlot: now, publicSlot: publicAt, uri: d!.uri, supply: 50n }), usdPayout)),
    );

    await mintAs(bob, "allowlist", 1);
    await reverts("a third mint for bob", 0x7029, () => mintAs(bob, "allowlist", 1));

    await exec(alice, await infoCall(thru, mint, COLLECTION, { about: "Plates cast in a drop.", website: "", x: "", discord: "" }));
    check((await readInfo(thru, mint))?.about === "Plates cast in a drop.", "the creator can edit details while the drop holds the authority");
    await reverts("someone else ending the drop early", 0x7007, async () => exec(bob, closeDropCall(coll)));
  }

  if (runs("public")) {
    step("public sale: 2 THRUSD until sold out");
    const d = await readDrop(thru, mint);
    check(d?.open, "drop still open (run from allowlist)");
    await waitFor(d.publicSlot);
    await reverts("paying the allowlist price in public", 0x700d, () => mintAs(admin, "allowlist"));
    await mintAs(admin, "public");
    await mintAs(alice, "public", 0);
    const before = await usdBalance(usdOf(bob));
    await reverts("bob over his limit in public too", 0x7029, () => mintAs(bob, "public"));
    check((await usdBalance(usdOf(bob))) === before, "a reverted mint costs nothing");
    await mintAs(admin, "public");
    const sold = await readDrop(thru, mint);
    check(sold?.minted === 5n, "5 of 5 minted");
    await reverts("minting past the supply", 0x7027, () => mintAs(admin, "public"));

    await exec(bob, closeDropCall(coll));
    check(!(await readDrop(thru, mint))?.open, "closed by a stranger once sold out");
    check((await authorityOf(mint)) === alice.address, "mint authority back with alice");
    const state = decodeNftMint((await accountData(mint))!)!;
    const nft = nftAddress(mint, state.nextId);
    await send(alice, {
      program: PROGRAM.nft,
      readWrite: [mint, nft, alice.address],
      stateUnits: 1,
      data: async (at) =>
        nftMintToIx(at, { mint, nft, owner: alice.address, uri: "patina:plate/after-the-drop?n=Proof&c=Low+Tide", flags: 3n, proof: await creationProof(nft) }),
    });
    console.log("  sold out, closed by bob, alice minting directly again");
  }

  if (runs("edition")) {
    step("open edition: free, no limit, ends after a few seconds");
    const now = await height();
    const uri = plateTemplate(randomBytes(10).toString("hex"), "Slack Water", COLLECTION, false);
    await exec(
      alice,
      await dropCall(
        thru,
        coll,
        terms({ currency: "THRU", price: 0n, allowPrice: 0n, startSlot: now, publicSlot: now, endSlot: now + 60n, supply: 0n, walletLimit: 0, uri }),
        alice.address,
      ),
    );
    const a = await mintAs(bob, "public");
    const b = await mintAs(bob, "public");
    const [pa, pb] = [decodeNft((await accountData(a))!)!, decodeNft((await accountData(b))!)!];
    check(pa.uri === uri && pb.uri === uri, "every copy carries the same artwork");
    const d = await readDrop(thru, mint);
    await waitFor(d!.endSlot);
    await reverts("minting after the end", 0x7026, () => mintAs(bob, "public"));
    await exec(bob, closeDropCall(coll));
    check((await authorityOf(mint)) === alice.address, "authority back after the end");
    console.log("  two free copies, closed after the end");
  }

  if (runs("attacks")) {
    step("attacks: borrowed allowlists and receipts, redirected money, wrong accounts");
    const now = await height();
    await exec(alice, await dropCall(thru, coll, terms({ startSlot: now, publicSlot: now + 3_000n, walletLimit: 1 }), usdPayout));
    for (const call of await allowlistCalls(thru, mint, [alice.address, bob.address])) await exec(alice, call);
    let d = (await readDrop(thru, mint))!;
    let named = { ...d, name: COLLECTION };

    // Swaps one account of an honest mint call for another, keeping the call otherwise as the site builds it.
    const tampered = async (who: Keys, swap: (p: MintDropParams, nextId: bigint) => MintDropParams, extra: string[] = []) => {
      const honest = await mintCall(thru, who.address, named, "allowlist", config, usdOf(who), who === bob ? 1 : 0);
      const state = decodeNftMint((await accountData(mint))!)!;
      const nft = nftAddress(mint, state.nextId);
      const base: MintDropParams = {
        currency: "THRUSD",
        config: marketConfigAddress(),
        drop,
        mint,
        nft,
        buyer: who.address,
        payFrom: usdOf(who),
        payProgram: PROGRAM.token,
        payout: usdPayout,
        treasury: config.treasuryUsd,
        allowlist: allowlistAddress(mint),
        receipt: mintReceiptAddress(mint, who.address),
        allowPos: who === bob ? 1 : 0,
        price: d.allowPrice,
        openedSlot: d.openedSlot,
        nftProof: new Uint8Array(),
      };
      const p = swap(base, state.nextId);
      return send(who, {
        program: PROGRAM.market,
        readWrite: [...honest.readWrite, p.nft, p.payFrom, p.payout, p.receipt, ...extra],
        readOnly: [...(honest.readOnly ?? []), p.allowlist, p.mint],
        stateUnits: 2,
        data: async (at) =>
          mintDropIx(at, {
            ...p,
            nftProof: await creationProof(p.nft),
            receiptProof: (await accountData(p.receipt)) ? undefined : await creationProof(p.receipt),
          }),
      });
    };

    // Night Ferry's allowlist has the admin on it; Low Tide's does not.
    const ferry = nftMintAddress(seed32("patina.drops.night-ferry"));
    const ferryList = await readAllowlist(thru, ferry);
    await reverts("another drop's allowlist", 0x7028, () =>
      tampered(admin, (p) => ({ ...p, allowlist: allowlistAddress(ferry), allowPos: ferryList.indexOf(admin.address) })),
    );
    await reverts("paying a wallet of the buyer's choosing", 0x7009, () => tampered(bob, (p) => ({ ...p, payout: usdOf(bob) })));
    await reverts("paying from someone else's dollars", 0x7007, () => tampered(bob, (p) => ({ ...p, payFrom: usdOf(alice) })));
    await reverts("minting another collection through this drop", 0x7024, () => tampered(bob, (p) => ({ ...p, mint: ferry })));
    await revertsAny("a piece address out of order", () => tampered(bob, (p, next) => ({ ...p, nft: nftAddress(mint, next + 1n) })));

    // Bob reads the drop, then alice swaps the artwork before his mint lands; the prices stay the same.
    const swapped = terms({ startSlot: d.startSlot, publicSlot: d.publicSlot, walletLimit: 1 });
    await exec(alice, await dropCall(thru, coll, swapped, usdPayout));
    await reverts("minting on terms the creator changed after the buyer looked", 0x702c, () => tampered(bob, (p) => p));
    d = (await readDrop(thru, mint))!;
    named = { ...d, name: COLLECTION };
    check(d.uri === swapped.uri, "the new terms stand");

    await mintAs(bob, "allowlist", 1);
    await reverts("a second mint on someone else's receipt", 0x7024, () => tampered(bob, (p) => ({ ...p, receipt: mintReceiptAddress(mint, alice.address) })));
    await reverts("closing with another collection named", 0x7024, () =>
      exec(alice, { ...closeDropCall(coll), readWrite: [drop, ferry], build: (at) => closeDropIx(at, { drop, mint: ferry }) }),
    );
    await exec(alice, closeDropCall(coll));
    check((await authorityOf(mint)) === alice.address, "authority back with alice");
    console.log("  every tampered call reverted; the honest one went through");
  }

  console.log("\nAll drop checks passed.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
