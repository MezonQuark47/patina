/**
 * Gives the demo collections a royalty and puts a few real offers on the shelf.
 *
 *   npx tsx --env-file=.env.local scripts/seed-offers.ts
 */
import { deriveTokenAccountAddress, parseTokenAccountData } from "@thru/programs/token";
import { Filter, FilterParamValue, PageRequest } from "@thru/sdk";

import { LISTING_SIZE, decodeConfig, decodeListing, decodeNftMint, decodeOffer, decodeVault } from "../src/chain/accounts";
import { collectionProfileAddress, marketConfigAddress, offerAddress, vaultAddress } from "../src/chain/addresses";
import { makeOfferIx, setCollectionIx } from "../src/chain/instructions";
import { PROGRAM } from "../src/chain/network";
import { accountData, creationProof, key, send, step, thru, withRetry } from "./lib";

async function main() {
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

  // Betanet's dollar only comes from the faucet; an offer the buyer cannot cover is skipped below.
  step("THRUSD balances");
  const funds = new Map<string, bigint>();
  for (const kp of Object.values(people)) {
    const account = usdOf(kp.address);
    const amount = parseTokenAccountData(await withRetry(() => thru.accounts.get(account))).amount;
    funds.set(kp.address, amount);
    console.log(`  ${kp === people.alice ? "alice" : "bob"} ${Number(amount) / 1e6} (top up: thru faucet withdraw uusd ${account} 100)`);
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
    const existing = await accountData(offer);
    if (existing && decodeOffer(existing)?.open) continue;
    const price = (l.price * 7n) / 10n;
    const left = funds.get(buyer.address) ?? 0n;
    if (left < price) {
      console.log(`  skipped ${l.nft.slice(0, 8)}…: buyer has ${Number(left) / 1e6}`);
      continue;
    }
    funds.set(buyer.address, left - price);
    await send(buyer, {
      program: PROGRAM.market,
      readWrite: [offer, usdOf(buyer.address), v.usdAccount, vault],
      readOnly: [config, l.nft, l.mint, PROGRAM.token],
      stateUnits: existing ? 0 : 1,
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
          proof: existing ? undefined : await creationProof(offer),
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
