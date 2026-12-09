# Patina

An NFT market on [Thru](https://thru.org). Pieces are listed in THRU or THRUSD, held by a per-piece listing account while on sale, and settled in one transaction: payment to the seller, a 2.5% fee to the treasury, the creator's royalty, and the piece to the buyer. Anyone can also make an escrowed offer on any piece, listed or not.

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

`app/.env.local` holds `THRU_API_KEY` for server-side reads. It is only used by route handlers and server components and never shipped to the browser.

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
npm run seed                    # adds two demo collections to the shelf
npm run configure -- <mint> 250 # switch the THRUSD mint or the fee (admin key only)
```

Script keys live in `app/.keys` and are betanet-only.

## Known gaps

- The market currently settles THRUSD on a test mint (`PUSD`). Once the wallet's THRUSD mint is confirmed, run `npm run configure -- <mint>`.
- Paying in THRU from a passkey wallet (buying or offering) goes through the wallet program's `transfer`; it has not been exercised end to end yet. EOA payments are covered by the scripts.
- Signing sessions (cart checkout, bulk listing) have not been run from a passkey wallet yet. The builders they send are covered by `npm run batch`.
- After switching the THRUSD mint, open a vault token account for the new mint and run `init_vault` again so new offers escrow there.
