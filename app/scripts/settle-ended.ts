/**
 * One keeper pass by hand: closes drops that have ended or sold out, then
 * settles auctions whose bidding has closed with a bid in, paying with
 * PATINA_KEEPER_KEY from .env.local. The running server does the same every
 * twenty seconds when that key is set.
 *
 *   npm run settle
 */
import { closeFinished, settleClosed } from "../src/chain/keeper";

async function main() {
  const closed = await closeFinished();
  const settled = await settleClosed();
  console.log(closed.length ? `closed drops ${closed.join(", ")}` : "no drops to close");
  console.log(settled.length ? `settled ${settled.join(", ")}` : "nothing to settle (or PATINA_KEEPER_KEY is not set)");
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
