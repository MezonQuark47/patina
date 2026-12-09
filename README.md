# Patina

An NFT market on [Thru](https://thru.org). Pieces are listed in THRU or THRUSD, held by a per-piece listing account while on sale, and settled in one transaction: payment to the seller, a 2.5% fee to the treasury, the creator's royalty, and the piece to the buyer. Anyone can also make an escrowed offer on any piece, listed or not, and owners can put a piece up for a timed auction instead of a fixed price.

Runs on **betanet**.

| | Address |
| --- | --- |
| Market program | `tag4KEg5EFpjiRDJ_QVCAu9EuY6scpvOHsUbxr-c8AkXCp` |
| Market config | `taNcMcFqNruuIKBHNS31w5S9jw0cxagrXBqWs0BiHrBJkU` |
| Offer vault | `taDLDhyBnT4kwa1XQbhuWRsgWKlgzOxgxDWwubvc2azlED` |
| NFT program (Thru core) | `taNFTjOaeDBSPHNf0LVRWAkF4raUFQgrz0EQIgJd60ENb5` |

## Layout

```
programs/market     C program for the Thru VM, plus its ABI
programs/abi/vendor ABIs of the core programs we call (nft, token, wallet, eoa)
app                 Next.js site: landing, market, piece pages, studio, vault
app/src/chain       addresses, instruction encoders, account decoders, server reads
app/scripts         betanet scripts: e2e run, demo seeding, config changes
```

## How a listing works

- `list` creates (or reuses) the listing account at `pda(market, nft)` and moves the NFT's ownership to it.
- `buy` checks the exact price and currency the buyer signed for, pays the seller and the treasury through the EOA, wallet or token program, then has the listing release the NFT to the buyer.
- `cancel` and `reprice` are seller-only. The listing keeps the last buyer, last price and sale count.
- `set_collection` lets a collection's mint authority set a royalty (up to 10%) and an on-chain name. The profile lives at `pda(market, sha256("patina.collection" || mint))`; `buy` and `accept_offer` derive that address themselves, so the royalty cannot be skipped.
- `make_offer` moves the offer into the vault (THRU onto the vault account, THRUSD into its token account). `accept_offer` pays out of the vault and moves the piece, whether it sits in the seller's wallet or in its listing. `cancel_offer` refunds the buyer; anyone may sweep an expired offer, and the money still only goes back to the buyer.

## Auctions

- `create_auction` moves the piece into its auction account at `pda(market, sha256("patina.auction" || nft))`, with a reserve, a minimum raise (`step_bps`) and a length in slots (60 to 20,000,000).
- `bid` takes the new bid into the vault and, in the same transaction, refunds the bid it beats to the account it came from. The first bid must meet the reserve; each later one must clear the leader by the step, and at least one raw unit. A bid inside the last 400 slots (about a minute) pushes the close out to 400 slots from that bid.
- `settle_auction` is open to anyone once the close has passed. With a bid, the vault pays the seller, the fee and the royalty, and the piece goes to the winner; without one, the piece goes back to the seller.
- `cancel_auction` is the seller's, and only until the first bid.

With `PATINA_KEEPER_KEY` (a hex private key) in `app/.env.local`, the running server settles closed auctions itself every twenty seconds; `src/instrumentation.ts` starts the loop and the key only pays for the transactions. `npm run settle` runs one such pass by hand. On a host without a long-running process, call that pass from a scheduled job instead.

## Live updates and notices

The server keeps one subscription to the market program's events (`thru.events.stream`, filtered by program) for as long as any tab listens, plus a minute after the last one leaves. Each event first drops the cached reads it changed, then goes out to every open tab over server-sent events at `/api/live`.

- The activity page slots new events in on top; piece, market and collection pages refresh when an event touches them.
- The bell in the masthead turns events into notices for the connected wallet: its piece sold, a bid or an offer on its piece, being outbid, its offer accepted, an auction won, and news on watched pieces. Whether an event concerns the wallet is decided in the browser against the wallet's holdings as they stood before the event.
- Notices and the read marker are kept in the browser, per wallet. With desktop alerts allowed, a notice that lands while the tab is in the background shows as a system notification. Nothing is sent while no Patina tab is open.

## Several at once

The cart lives in the browser. Checkout re-reads every listing first, flags pieces that sold or changed price, and checks both balances. With more than one piece the wallet is asked once for a fifteen-minute signing session; each purchase then goes through in turn, is checked again right before it is sent, and the session is revoked when the run ends. If the wallet cannot open a session, every step asks for its own approval.

A collection page can sweep its floor into the cart, and the vault lists or withdraws a selection of pieces the same way.

## Creating accounts

Listing for the first time, making an offer, opening a THRUSD account and casting all create an account, and the state proof that goes with it is only accepted for roughly ninety slots (about thirteen seconds). An approval that takes longer, such as the new-window prompt the wallet uses on plain `http://localhost`, lets the proof go stale. So for these calls the wallet first approves a two-minute signing session, with no clock running, and the call is then built, proved and signed in one go. Proofs are always fetched inside `build`, right before signing.

The program reads its instruction bytes from the entry registers rather than the transaction body, so it behaves the same when the hosted wallet invokes it on a user's behalf.

## Running

```bash
cd app
npm install
npm run dev            # http://localhost:3000
npm run dev:https      # passkeys stay inside the wallet iframe; asks to trust a local CA once
```

`app/.env.local` holds `THRU_API_KEY` for server-side reads and, optionally, `PATINA_KEEPER_KEY` for settling auctions. Both are only read on the server and never shipped to the browser.

## Program

Build in WSL or Linux (the Thru toolchain is x86_64 Linux only):

```bash
cd programs/market
RISCV_TOOLCHAIN_ROOT=$HOME/.thru/sdk/toolchain make
thru program upgrade patina_market build/thruvm/bin/patina_market_c.bin --abi patina_market.abi.yaml
```

After changing the ABI, regenerate the TypeScript bindings:

```bash
thru abi codegen --files programs/market/patina_market.abi.yaml --language typescript --output app/src/chain/generated
```

## Scripts

```bash
npm run e2e                     # list / reprice / buy / cancel against betanet
npm run offers                  # vault, royalties, offers
npm run seed:offers             # demo royalties and offers
npm run batch                   # the cart and bulk-tool builders, end to end
npm run auctions                # auctions in both currencies, refunds, reverts, settlement
npm run settle                  # one keeper pass: settle every auction past its close
npm run seed                    # adds two demo collections to the shelf
npm run configure -- <mint> 250 # change the fee (admin key only)
npm run migrate:usd -- <mint>   # report what moving the dollar side to <mint> touches; add --apply to do it
```

Script keys live in `app/.keys` and are betanet-only.

## The dollar side

On betanet the dollar is the token with ticker `UUSD` (`tac_rV85xIbDw3lZ33fHXrW8K6I9NpbmPJBS58-tDWVPNj`, 6 decimals). It is what the wallet's deposits and the faucet pay out, and the wallet shows it as plain dollars; the site calls it THRUSD. Testers top up with `thru faucet withdraw uusd <token-account> 100`.

Escrowed offers can only be refunded in the mint the config currently names, so `migrate:usd` withdraws open dollar offers before it switches, then opens new treasury, vault and creator accounts, re-points royalties and moves listing payouts. It refuses to switch while another wallet still has a dollar offer open.

## Known gaps

- Paying in THRU from a passkey wallet (buying or offering) goes through the wallet program's `transfer`; it has not been exercised end to end yet. EOA payments are covered by the scripts.
- Signing sessions (cart checkout, bulk listing) have not been run from a passkey wallet yet. The builders they send are covered by `npm run batch`.
- Auctions have been run end to end with script keys (`npm run auctions`), not yet from a passkey wallet. A THRU refund to an outbid passkey wallet goes through the same vault transfer as an offer refund.