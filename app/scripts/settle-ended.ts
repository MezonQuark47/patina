/**
 * Settles every auction whose bidding has closed. Settling is open to anyone,
 * so this runs on the admin key and only pays for the transactions.
 *
 *   npm run settle
 */
import { deriveTokenAccountAddress } from "@thru/programs/token";
import { Filter, FilterParamValue, PageRequest } from "@thru/sdk";

import { AUCTION_SIZE, decodeAuction } from "../src/chain/accounts";
import { vaultAddress } from "../src/chain/addresses";
import { PROGRAM } from "../src/chain/network";
import { readConfig, readRoyalty, settleCall } from "../src/wallet/trade";
import { accountData, key, send, thru, withRetry } from "./lib";

async function main() {
  const admin = await key("admin");
  const config = await readConfig(thru);
  if (!config) throw new Error("market config missing");
  const vault = {
    address: vaultAddress(),
    usdAccount: deriveTokenAccountAddress(thru, vaultAddress(), config.usdMint, PROGRAM.token).address,
  };

  const filter = new Filter({
    expression: `account.meta.owner.value == params.owner_bytes && account.meta.data_size == uint(${AUCTION_SIZE})`,
    params: { owner_bytes: FilterParamValue.pubkey(PROGRAM.market) },
  });
  const listed = await withRetry(() => thru.accounts.list({ filter, page: new PageRequest({ pageSize: 200 }) }));
  const height = (await withRetry(() => thru.blocks.getBlockHeight())).finalized;

  let settled = 0;
  for (const row of listed.accounts) {
    const a = decodeAuction((await accountData(row.address.toThruFmt()))!);
    if (!a?.open || height <= a.endSlot) continue;
    const piece = { address: a.nft, mint: a.mint, name: a.nft };
    const call = settleCall(piece, a, config, await readRoyalty(thru, a.mint), vault);
    await send(admin, { program: call.program, readWrite: call.readWrite, readOnly: call.readOnly, data: (at) => call.build(at) });
    console.log(`  ${a.nft.slice(0, 8)}… ${a.bidder ? `to ${a.bidder.slice(0, 8)}… for ${a.bid}` : "back to the seller"}`);
    settled++;
  }
  console.log(settled ? `settled ${settled}` : "nothing to settle");
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
