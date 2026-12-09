/**
 * One keeper pass by hand: settles auctions whose bidding has closed with a bid in,
 * paying with PATINA_KEEPER_KEY from .env.local. The running server does the
 * same every twenty seconds when that key is set.
 *
 *   npm run settle
 */
import { settleClosed } from "../src/chain/keeper";

settleClosed()
  .then((done) => console.log(done.length ? `settled ${done.join(", ")}` : "nothing to settle (or PATINA_KEEPER_KEY is not set)"))
  .catch((err) => {
    console.error(err instanceof Error ? err.message : err);
    process.exit(1);
  });
