/**
 * Moves the market's dollar side to another token mint.
 *
 *   npx tsx --env-file=.env.local scripts/migrate-usd.ts <mint>           # report only
 *   npx tsx --env-file=.env.local scripts/migrate-usd.ts <mint> --apply
 *
 * Offers escrowed in the old mint can only be refunded while the config still
 * points at it, so those are withdrawn first. Everything the script keys
 * control (offers, listings, royalty accounts) is moved over; whatever other
 * wallets hold is reported, since only their owners can sign for it.
 */
import { createInitializeAccountInstruction, deriveTokenAccountAddress, parseMintAccountData, parseTokenAccountData } from "@thru/programs/token";
import type { GeneratedKeyPair } from "@thru/sdk";
import { Filter, FilterParamValue, PageRequest } from "@thru/sdk";
import { decodeAddress } from "@thru/sdk/helpers";

import {
  COLLECTION_SIZE,
  LISTING_SIZE,
  OFFER_SIZE,
  decodeCollection,
  decodeConfig,
  decodeListing,
  decodeOffer,
  decodeVault,
} from "../src/chain/accounts";
import { marketConfigAddress, vaultAddress } from "../src/chain/addresses";
import { cancelOfferIx, configureIx, initVaultIx, repriceIx, setCollectionIx } from "../src/chain/instructions";
import { PROGRAM } from "../src/chain/network";
import { accountData, creationProof, key, send, step, thru, withRetry } from "./lib";

const short = (a: string) => `${a.slice(0, 8)}…`;

async function ownedBy(size: number) {
  const filter = new Filter({
    expression: `account.meta.owner.value == params.owner_bytes && account.meta.data_size == uint(${size})`,
    params: { owner_bytes: FilterParamValue.pubkey(PROGRAM.market) },
  });
  const res = await withRetry(() => thru.accounts.list({ filter, page: new PageRequest({ pageSize: 200 }) }));
  return res.accounts.map((a) => a.address.toThruFmt());
}

async function tokenMintOf(address: string): Promise<string | null> {
  try {
    return parseTokenAccountData(await withRetry(() => thru.accounts.get(address))).mint;
  } catch {
    return null;
  }
}

async function main() {
  const [mint, flag] = process.argv.slice(2);
  if (!mint) throw new Error("usage: migrate-usd.ts <mint> [--apply]");
  const apply = flag === "--apply";

  const info = parseMintAccountData(await withRetry(() => thru.accounts.get(mint)));
  console.log(`target mint ${mint}: ${info.ticker || "(no ticker)"}, ${info.decimals} decimals`);
  if (info.decimals !== 6) throw new Error("The site assumes 6 decimals on the dollar side");

  const admin = await key("admin");
  const keys = new Map<string, [string, GeneratedKeyPair]>();
  for (const name of ["admin", "alice", "bob"]) {
    const kp = await key(name);
    keys.set(kp.address, [name, kp]);
  }
  const who = (address: string) => keys.get(address)?.[0] ?? short(address);

  const config = marketConfigAddress();
  const cfg = decodeConfig((await accountData(config))!)!;
  const vault = vaultAddress();
  const v = decodeVault((await accountData(vault)) ?? new Uint8Array());
  console.log(`current mint ${cfg.usdMint}`);
  if (cfg.admin !== admin.address) throw new Error("Config admin is not .keys/admin");

  const usdOf = (owner: string) => deriveTokenAccountAddress(thru, owner, mint, PROGRAM.token).address;

  const listings = [];
  for (const address of await ownedBy(LISTING_SIZE)) {
    const l = decodeListing((await accountData(address))!);
    if (l?.open && l.currency === "THRUSD") listings.push({ address, ...l, payoutMint: await tokenMintOf(l.payout) });
  }
  const offers = [];
  for (const address of await ownedBy(OFFER_SIZE)) {
    const o = decodeOffer((await accountData(address))!);
    if (o?.open && o.currency === "THRUSD") offers.push({ address, ...o });
  }
  const profiles = [];
  for (const address of await ownedBy(COLLECTION_SIZE)) {
    const p = decodeCollection((await accountData(address))!);
    if (p && p.royaltyBps) profiles.push({ address, ...p, usdMint: await tokenMintOf(p.creatorUsd) });
  }

  step("dollar listings");
  for (const l of listings) {
    const moved = l.payoutMint === mint;
    console.log(`  ${short(l.nft)} ${Number(l.price) / 1e6} by ${who(l.seller)}${moved ? " (already on target)" : ""}`);
  }
  step("dollar offers");
  for (const o of offers) console.log(`  ${short(o.nft)} ${Number(o.price) / 1e6} from ${who(o.buyer)}`);
  step("royalty profiles");
  for (const p of profiles) {
    console.log(`  ${p.name ?? short(p.mint)} ${p.royaltyBps / 100}% by ${who(p.creator)}${p.usdMint === mint ? " (already on target)" : ""}`);
  }

  const stuck = offers.filter((o) => !keys.has(o.buyer));
  if (stuck.length && cfg.usdMint !== mint) {
    console.log(`\n${stuck.length} dollar offer(s) belong to other wallets. Their owners must withdraw them before the switch,`);
    console.log("or the escrowed tokens stay in the old vault account.");
    if (apply) throw new Error("Refusing to switch with foreign offers still open");
  }
  if (!apply) {
    console.log("\nreport only; pass --apply to migrate");
    return;
  }

  async function openUsd(payer: GeneratedKeyPair, owner: string) {
    const account = usdOf(owner);
    if ((await accountData(account)) !== null) return account;
    await send(payer, {
      program: PROGRAM.token,
      readWrite: [account],
      readOnly: [mint, owner],
      stateUnits: 1,
      data: async (_, byBytes) =>
        createInitializeAccountInstruction({
          tokenAccountBytes: decodeAddress(account),
          mintAccountBytes: decodeAddress(mint),
          ownerAccountBytes: decodeAddress(owner),
          seedBytes: new Uint8Array(32),
          stateProof: await creationProof(account),
        })({ getAccountIndex: byBytes }),
    });
    console.log(`  opened ${account} for ${who(owner)}`);
    return account;
  }

  if (cfg.usdMint !== mint) {
    step("refund script offers from the old mint");
    if (!v) throw new Error("Vault missing");
    for (const o of offers) {
      const kp = keys.get(o.buyer)![1];
      const refund = deriveTokenAccountAddress(thru, o.buyer, cfg.usdMint, PROGRAM.token).address;
      await send(kp, {
        program: PROGRAM.market,
        readWrite: [o.address, vault, v.usdAccount, refund],
        readOnly: [config, PROGRAM.token],
        data: (at) => cancelOfferIx(at, { config, offer: o.address, vault, escrow: v.usdAccount, refund }),
      });
      console.log(`  withdrew ${Number(o.price) / 1e6} on ${short(o.nft)} for ${who(o.buyer)}`);
    }

    step("point the config at the new mint");
    const treasuryUsd = await openUsd(admin, admin.address);
    await send(admin, {
      program: PROGRAM.market,
      readWrite: [config],
      data: (at) => configureIx(at, { config, feeBps: cfg.feeBps, treasury: cfg.treasury, treasuryUsd, usdMint: mint }),
    });
    console.log(`  config now settles on ${mint}`);
  }

  step("vault");
  const vaultUsd = await openUsd(admin, vault);
  if (v?.usdAccount !== vaultUsd) {
    await send(admin, {
      program: PROGRAM.market,
      readWrite: [vault],
      readOnly: [config, vaultUsd],
      data: (at) => initVaultIx(at, { config, vault, vaultUsd }),
    });
    console.log(`  vault escrows into ${vaultUsd}`);
  }

  step("royalty accounts");
  for (const p of profiles) {
    if (p.usdMint === mint) continue;
    const entry = keys.get(p.creator);
    if (!entry) {
      console.log(`  ${p.name ?? short(p.mint)}: creator ${short(p.creator)} has to save the collection again`);
      continue;
    }
    const creatorUsd = await openUsd(admin, p.creator);
    await send(entry[1], {
      program: PROGRAM.market,
      readWrite: [p.address],
      readOnly: [config, p.mint, creatorUsd],
      data: (at) =>
        setCollectionIx(at, {
          config,
          collection: p.address,
          mint: p.mint,
          creatorUsd,
          royaltyBps: p.royaltyBps,
          creator: p.creator,
          name: p.name ?? "",
        }),
    });
    console.log(`  ${p.name ?? short(p.mint)} royalties now land on ${short(creatorUsd)}`);
  }

  step("listing payouts");
  for (const l of listings) {
    if (l.payoutMint === mint) continue;
    const entry = keys.get(l.seller);
    if (!entry) {
      console.log(`  ${short(l.nft)}: seller ${short(l.seller)} has to reprice it`);
      continue;
    }
    const payout = await openUsd(admin, l.seller);
    await send(entry[1], {
      program: PROGRAM.market,
      readWrite: [l.address],
      readOnly: [config, payout],
      data: (at) => repriceIx(at, { currency: "THRUSD", config, listing: l.address, payout, price: l.price }),
    });
    console.log(`  ${short(l.nft)} now pays out to ${short(payout)}`);
  }

  console.log("\ndone");
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
