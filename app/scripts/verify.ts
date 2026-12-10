/**
 * Grants or removes a collection's verified badge, signed by the config admin.
 * Run it once a request has been checked (see the Get verified page).
 *
 *   npm run verify -- <collection mint>          verify
 *   npm run verify -- <collection mint> --off    remove the badge
 */
import { decodeCollection } from "../src/chain/accounts";
import { collectionProfileAddress } from "../src/chain/addresses";
import type { WalletCall } from "../src/wallet/submit";
import { readInfo, verifyCall } from "../src/wallet/trade";
import { accountData, check, key, send, thru } from "./lib";

async function main() {
  const [mint, flag] = process.argv.slice(2);
  check(mint && /^ta[A-Za-z0-9_-]{44}$/.test(mint), "pass a collection mint address");
  const verified = flag !== "--off";

  const profile = await accountData(collectionProfileAddress(mint));
  const name = profile ? decodeCollection(profile)?.name : null;
  if (verified) check(name, "the collection needs an on-chain name (set it in Create) before it can be verified");

  const admin = await key("admin");
  const call: WalletCall = await verifyCall(thru, mint, verified);
  await send(admin, { program: call.program, readWrite: call.readWrite, readOnly: call.readOnly, stateUnits: call.stateUnits, data: (at) => call.build(at) });

  const info = await readInfo(thru, mint);
  check(Boolean(info?.verified) === verified, "badge state did not change");
  console.log(verified ? `verified "${info!.verifiedName}" (${mint})` : `removed the badge from ${mint}`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
