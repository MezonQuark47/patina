/**
 * Stocks the shelf with a couple of small collections so the market is not
 * empty on a fresh deploy. Safe to re-run: it only adds.
 *
 *   npx tsx --env-file=.env.local scripts/seed.ts
 */
import { randomBytes } from "node:crypto";

import { deriveTokenAccountAddress } from "@thru/programs/token";

import { decodeConfig, decodeNftMint } from "../src/chain/accounts";
import { toRaw } from "../src/chain/amount";
import { collectionProfileAddress, listingAddress, marketConfigAddress, nftAddress, nftMintAddress } from "../src/chain/addresses";
import { buyIx, listIx, nftInitializeMintIx, nftMintToIx } from "../src/chain/instructions";
import { plateUri } from "../src/chain/metadata";
import { PROGRAM, type Currency } from "../src/chain/network";
import { accountData, creationProof, ensureAccount, key, send, step, thru } from "./lib";

type Keypair = Awaited<ReturnType<typeof key>>;
type Plate = { title: string; currency: Currency; price: string; sellTo?: "alice" | "bob" };

const COLLECTIONS: { owner: "alice" | "bob"; name: string; plates: Plate[] }[] = [
  {
    owner: "alice",
    name: "Foundry Proofs",
    plates: [
      { title: "First Pour", currency: "THRUSD", price: "48" },
      { title: "Sprue", currency: "THRUSD", price: "12.5", sellTo: "bob" },
      { title: "Lost Wax", currency: "THRU", price: "0.000004" },
      { title: "Bell Metal", currency: "THRUSD", price: "120" },
      { title: "Quench", currency: "THRUSD", price: "26" },
      { title: "Verdigris Study I", currency: "THRU", price: "0.0000025" },
    ],
  },
  {
    owner: "bob",
    name: "Harbour Bells",
    plates: [
      { title: "Low Tide", currency: "THRUSD", price: "18" },
      { title: "Buoy No. 4", currency: "THRUSD", price: "9.75" },
      { title: "Salt Bloom", currency: "THRU", price: "0.000003" },
      { title: "Night Ferry", currency: "THRUSD", price: "64" },
    ],
  },
];

async function main() {
  const people = { alice: await key("alice"), bob: await key("bob") };
  for (const kp of Object.values(people)) await ensureAccount(kp);

  const config = marketConfigAddress();
  const cfg = decodeConfig((await accountData(config)) ?? new Uint8Array());
  if (!cfg) throw new Error("Market config missing; run scripts/e2e.ts first");
  const usdOf = (kp: Keypair) => deriveTokenAccountAddress(thru, kp.address, cfg.usdMint, PROGRAM.token).address;

  for (const coll of COLLECTIONS) {
    const owner = people[coll.owner];
    step(`${coll.name} (${coll.owner})`);

    const seed = randomBytes(32);
    const mint = nftMintAddress(seed);
    await send(owner, {
      program: PROGRAM.nft,
      readWrite: [mint],
      stateUnits: 1,
      data: async (at) => nftInitializeMintIx(at, { mint, authority: owner.address, seed, proof: await creationProof(mint) }),
    });

    for (const plate of coll.plates) {
      const state = decodeNftMint((await accountData(mint))!)!;
      const nft = nftAddress(mint, state.nextId);
      const uri = plateUri(randomBytes(12).toString("hex"), plate.title, coll.name);
      await send(owner, {
        program: PROGRAM.nft,
        readWrite: [mint, nft, owner.address],
        stateUnits: 1,
        data: async (at) => nftMintToIx(at, { mint, nft, owner: owner.address, uri, flags: 3n, proof: await creationProof(nft) }),
      });

      const listing = listingAddress(nft);
      const payout = plate.currency === "THRU" ? owner.address : usdOf(owner);
      const price = toRaw(plate.price, plate.currency);
      await send(owner, {
        program: PROGRAM.market,
        readWrite: [listing, nft, mint],
        readOnly: [config, PROGRAM.nft, payout],
        stateUnits: 1,
        data: async (at) =>
          listIx(at, { currency: plate.currency, config, listing, nft, mint, payout, price, proof: await creationProof(listing) }),
      });
      console.log(`  ${plate.title.padEnd(20)} listed at ${plate.price} ${plate.currency}`);

      if (plate.sellTo) {
        const buyer = people[plate.sellTo];
        const usd = plate.currency === "THRUSD";
        const payFrom = usd ? usdOf(buyer) : buyer.address;
        const treasury = usd ? cfg.treasuryUsd : cfg.treasury;
        const payProgram = usd ? PROGRAM.token : PROGRAM.eoa;
        await send(buyer, {
          program: PROGRAM.market,
          readWrite: [listing, nft, mint, buyer.address, payFrom, payout, treasury],
          readOnly: [config, PROGRAM.nft, payProgram, collectionProfileAddress(mint)],
          data: (at) =>
            buyIx(at, {
              currency: plate.currency,
              config,
              listing,
              nft,
              mint,
              buyer: buyer.address,
              payFrom,
              payout,
              treasury,
              payProgram,
              collection: collectionProfileAddress(mint),
              royalty: treasury,
              price,
            }),
        });
        console.log(`  ${" ".repeat(20)} sold to ${plate.sellTo}`);
      }
    }
  }
  console.log("\nshelf stocked");
}

main().catch((err) => {
  console.error(`\n${err instanceof Error ? err.message : err}`);
  process.exit(1);
});
