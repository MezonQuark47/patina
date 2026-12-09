/**
 * Points the market at a THRUSD mint and sets the fee. Only the admin key that
 * created the config can run it.
 *
 *   npx tsx --env-file=.env.local scripts/configure.ts <usd-mint> [fee-bps]
 */
import { createInitializeAccountInstruction, deriveTokenAccountAddress } from "@thru/programs/token";
import { decodeAddress } from "@thru/sdk/helpers";

import { decodeConfig } from "../src/chain/accounts";
import { marketConfigAddress } from "../src/chain/addresses";
import { configureIx } from "../src/chain/instructions";
import { PROGRAM } from "../src/chain/network";
import { accountData, creationProof, key, send, thru } from "./lib";

async function main() {
  const [usdMint, feeArg] = process.argv.slice(2);
  if (!usdMint) throw new Error("usage: configure.ts <usd-mint> [fee-bps]");

  const admin = await key("admin");
  const config = marketConfigAddress();
  const current = decodeConfig((await accountData(config)) ?? new Uint8Array());
  if (!current) throw new Error("No market config yet; run scripts/e2e.ts once to create it");
  if (current.admin !== admin.address) throw new Error(`Config admin is ${current.admin}, not .keys/admin`);

  const treasuryUsd = deriveTokenAccountAddress(thru, admin.address, usdMint, PROGRAM.token).address;
  if ((await accountData(treasuryUsd)) === null) {
    const proof = await creationProof(treasuryUsd);
    await send(admin, {
      program: PROGRAM.token,
      readWrite: [treasuryUsd],
      readOnly: [usdMint],
      stateUnits: 1,
      data: (_, byBytes) =>
        createInitializeAccountInstruction({
          tokenAccountBytes: decodeAddress(treasuryUsd),
          mintAccountBytes: decodeAddress(usdMint),
          ownerAccountBytes: decodeAddress(admin.address),
          seedBytes: new Uint8Array(32),
          stateProof: proof,
        })({ getAccountIndex: byBytes }),
    });
    console.log(`opened treasury account ${treasuryUsd}`);
  }

  const feeBps = feeArg ? Number(feeArg) : current.feeBps;
  await send(admin, {
    program: PROGRAM.market,
    readWrite: [config],
    data: (at) => configureIx(at, { config, feeBps, treasury: current.treasury, treasuryUsd, usdMint }),
  });
  console.log(`market now settles dollars on ${usdMint} with a ${feeBps} bps fee`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
