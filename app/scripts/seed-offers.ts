/**
 * Gives the demo collections a royalty and puts a few real offers on the shelf.
 *
 *   npx tsx --env-file=.env.local scripts/seed-offers.ts
 */
import { createMintToInstruction, deriveTokenAccountAddress, parseTokenAccountData } from "@thru/programs/token";
import { decodeAddress } from "@thru/sdk/helpers";
import { Filter, FilterParamValue, PageRequest } from "@thru/sdk";

import { LISTING_SIZE, decodeConfig, decodeListing, decodeNftMint, decodeVault } from "../src/chain/accounts";
import { collectionProfileAddress, marketConfigAddress, offerAddress, vaultAddress } from "../src/chain/addresses";
import { makeOfferIx, setCollectionIx } from "../src/chain/instructions";
import { PROGRAM } from "../src/chain/network";
import { accountData, creationProof, key, send, step, thru, withRetry } from "./lib";

async function main() {
  const admin = await key("admin");
  const people = { alice: await key("alice"), bob: await key("bob") };
  const byAddress = new Map(Object.values(people).map((kp) => [kp.address, kp]));

  const config = marketConfigAddress();
  const cfg = decodeConfig((await accountData(config))!)!;
  const vault = vaultAddress();
  const v = decodeVault((await accountData(vault)) ?? new Uint8Array());
  if (!v) throw new Error("Vault missing; run scripts/offers.ts first");
  const usdOf = (owner: string) => deriveTokenAccountAddress(thru, owner, cfg.usdMint, PROGRAM.token).address;

  const filter = new Filter({
    expression: `account.meta.owner.value == params.owner_bytes && account.meta.data_size == uint(${LISTING_SIZE})`,
    params: { owner_bytes: FilterParamValue.pubkey(PROGRAM.market) },
  });
  const listed = await withRetry(() => thru.accounts.list({ filter, page: new PageRequest({ pageSize: 200 }) }));
  const open = [];
  for (const a of listed.accounts) {
    const l = decodeListing((await accountData(a.address.toThruFmt()))!);
    if (l?.open) open.push(l);
  }

  // The demo THRUSD is a test mint the admin key controls, so top the testers up.
  step("test THRUSD");
  for (const kp of Object.values(people)) {
    const account = usdOf(kp.address);
    const amount = parseTokenAccountData(await withRetry(() => thru.accounts.get(account))).amount;
    if (amount >= 200_000_000n) continue;
    await send(admin, {
      program: PROGRAM.token,
      readWrite: [cfg.usdMint, account],
      data: (_, byBytes) =>
        createMintToInstruction({
          mintAccountBytes: decodeAddress(cfg.usdMint),
          destinationAccountBytes: decodeAddress(account),
          authorityAccountBytes: decodeAddress(admin.address),
          amount: 300_000_000n,
        })({ getAccountIndex: byBytes }),
    });
    console.log(`  minted 300 to ${kp.address.slice(0, 8)}…`);
  }

  step("royalties");
  const names: Record<string, string> = { alice: "Foundry Proofs", bob: "Harbour Bells" };
  for (const mint of new Set(open.map((l) => l.mint))) {
    const m = decodeNftMint((await accountData(mint))!);
    const owner = m && byAddress.get(m.authority);
    if (!owner) continue;
    const who = owner === people.alice ? "alice" : "bob";
    const profile = collectionProfileAddress(mint);
    const exists = (await accountData(profile)) !== null;
    await send(owner, {
      program: PROGRAM.market,
      readWrite: [profile],
      readOnly: [config, mint, usdOf(owner.address)],
      stateUnits: exists ? 0 : 1,
      data: async (at) =>
        setCollectionIx(at, {
          config,
          collection: profile,
          mint,
          creatorUsd: usdOf(owner.address),
          royaltyBps: who === "alice" ? 500 : 250,
          creator: owner.address,
          name: names[who],
          proof: exists ? undefined : await creationProof(profile),
        }),
    });
    console.log(`  ${names[who]} → ${who === "alice" ? "5%" : "2.5%"}`);
  }

  step("offers");
  const usdListings = open.filter((l) => l.currency === "THRUSD").slice(0, 4);
  for (const l of usdListings) {
    const buyer = l.seller === people.alice.address ? people.bob : people.alice;
    const offer = offerAddress(l.nft, buyer.address);
    if ((await accountData(offer)) !== null) continue;
    const price = (l.price * 7n) / 10n;
    await send(buyer, {
      program: PROGRAM.market,
      readWrite: [offer, usdOf(buyer.address), v.usdAccount, vault],
      readOnly: [config, l.nft, l.mint, PROGRAM.token],
      stateUnits: 1,
      data: async (at) =>
        makeOfferIx(at, {
          currency: "THRUSD",
          config,
          offer,
          nft: l.nft,
          mint: l.mint,
          buyer: buyer.address,
          payFrom: usdOf(buyer.address),
          payProgram: PROGRAM.token,
          vault,
          escrow: v.usdAccount,
          price,
          expirySlot: 0n,
          proof: await creationProof(offer),
        }),
    });
    console.log(`  ${buyer === people.alice ? "alice" : "bob"} offered ${Number(price) / 1e6} THRUSD on ${l.nft.slice(0, 8)}…`);
  }
  console.log("\ndone");
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
