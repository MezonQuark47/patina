"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { feeFor, fromRaw, toRaw } from "@/chain/amount";
import { listingAddress, marketConfigAddress } from "@/chain/addresses";
import { repriceIx } from "@/chain/instructions";
import { explorer, PROGRAM, type Currency } from "@/chain/network";
import type { PieceMeta } from "@/chain/metadata";
import { AddToCart } from "@/components/cart/AddToCart";
import { short } from "@/lib/format";
import { buyCall, listCall, withdrawCall, type TradeConfig, type TradeRoyalty } from "@/wallet/trade";
import { openUsdAccountCall, useUsdAccount } from "@/wallet/usd";
import { useSession, useTx, type TxState } from "@/wallet/useSession";
import s from "./TradePanel.module.css";

export type TradeListing = { open: boolean; seller: string; payout: string; price: string; currency: Currency };
export type TradePiece = { address: string; mint: string; owner: string; transferable: boolean; name: string; meta: PieceMeta };

export function Status({ state, pending = "Settling on betanet" }: { state: TxState; pending?: string }) {
  if (state.stage === "idle") return null;
  const text =
    state.stage === "sign"
      ? "Confirm in your wallet"
      : state.stage === "submit"
        ? pending
        : state.stage === "done"
          ? "Done."
          : state.message;
  const sig = state.stage === "done" || state.stage === "error" ? state.signature : undefined;
  return (
    <p className={s.status} data-stage={state.stage} role="status">
      <span className={s.pip} />
      {text}
      {sig && (
        <a href={explorer.tx(sig)} target="_blank" rel="noreferrer">
          transaction →
        </a>
      )}
    </p>
  );
}

export function TradePanel({
  piece,
  listing,
  config,
  royalty,
  auctionForm,
}: {
  piece: TradePiece;
  listing: TradeListing | null;
  config: TradeConfig | null;
  royalty: TradeRoyalty;
  /** Offered to the owner next to a fixed-price listing. */
  auctionForm?: React.ReactNode;
}) {
  const [mode, setMode] = useState<"fixed" | "auction">("fixed");
  const router = useRouter();
  const { address, thru, signIn } = useSession();
  const { state, run, busy, reset } = useTx();
  const [tick, setTick] = useState(0);
  const usd = useUsdAccount(address, config?.usdMint, tick);

  const open = Boolean(listing?.open);
  const isSeller = open && address === listing!.seller;
  const isOwner = !open && address === piece.owner;
  const listingAddr = listingAddress(piece.address);
  const configAddr = marketConfigAddress();

  const [currency, setCurrency] = useState<Currency>(listing?.currency ?? "THRUSD");
  const [amount, setAmount] = useState(listing ? fromRaw(BigInt(listing.price), listing.currency, 9).replace(/,/g, "") : "");
  const [inputError, setInputError] = useState<string | null>(null);

  const after = async (sig: string | null) => {
    if (!sig) return;
    await fetch("/api/refresh", { method: "POST", body: JSON.stringify({ nft: piece.address, owner: address }) });
    setTick((t) => t + 1);
    router.refresh();
  };

  const parsed = (() => {
    try {
      const raw = toRaw(amount, currency);
      return raw > 0n ? raw : null;
    } catch {
      return null;
    }
  })();

  const openUsdAccount = async () => {
    if (!thru || !address || !config || !usd) return;
    await after(await run(await openUsdAccountCall(thru, address, config.usdMint, usd.address)));
  };

  const payoutFor = (c: Currency) => (c === "THRU" ? address! : (usd?.address ?? ""));

  const list = async () => {
    if (!thru || !address || !config || !parsed) return setInputError("Enter a price above zero.");
    setInputError(null);
    await after(await run(await listCall(thru, piece, parsed, currency, payoutFor(currency))));
  };

  const reprice = async () => {
    if (!config || !parsed) return setInputError("Enter a price above zero.");
    setInputError(null);
    const payout = payoutFor(currency);
    const sig = await run({
      program: PROGRAM.market,
      readWrite: [listingAddr],
      readOnly: [configAddr, payout],
      label: `Reprice to ${fromRaw(parsed, currency)} ${currency}`,
      build: (at) => repriceIx(at, { currency, config: configAddr, listing: listingAddr, payout, price: parsed }),
    });
    await after(sig);
  };

  const withdraw = async () => {
    if (!address) return;
    await after(await run(withdrawCall(address, piece)));
  };

  const buy = async () => {
    if (!thru || !address || !config || !listing) return;
    const terms = { payout: listing.payout, price: BigInt(listing.price), currency: listing.currency };
    await after(await run(await buyCall(thru, address, piece, terms, config, royalty, usd?.address ?? null)));
  };

  if (!config) {
    return (
      <div className={s.panel}>
        <p className={s.note}>The market is not configured on this network yet.</p>
      </div>
    );
  }

  const priceBlock = open && listing && (
    <div className={s.price}>
      <span className={s.k}>Asking</span>
      <span className={s.figure}>{fromRaw(BigInt(listing.price), listing.currency)}</span>
      <span className={s.unit}>{listing.currency}</span>
    </div>
  );

  const priceForm = (verb: string, action: () => void) => {
    const needsUsd = currency === "THRUSD" && usd && usd.balance === null;
    return (
      <div className={s.form}>
        <div className={s.row}>
          <div className={s.segment} role="radiogroup" aria-label="Currency">
            {(["THRUSD", "THRU"] as const).map((c) => (
              <button key={c} role="radio" aria-checked={currency === c} onClick={() => setCurrency(c)} disabled={busy}>
                {c}
              </button>
            ))}
          </div>
          <input
            className={s.amount}
            inputMode="decimal"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              setInputError(null);
              if (state.stage === "error") reset();
            }}
            placeholder="0.00"
            aria-label={`Price in ${currency}`}
          />
        </div>
        {parsed && (
          <p className={s.note}>
            You receive {fromRaw(parsed - feeFor(parsed, config.feeBps) - feeFor(parsed, royalty?.bps ?? 0), currency, 9)} {currency} after
            the {config.feeBps / 100}% market fee
            {royalty?.bps ? ` and the ${royalty.bps / 100}% creator royalty` : ""}.
          </p>
        )}
        {inputError && <p className={s.warn}>{inputError}</p>}
        {needsUsd ? (
          <button className={s.cta} onClick={openUsdAccount} disabled={busy}>
            Open a THRUSD account first
          </button>
        ) : (
          <button className={s.cta} onClick={action} disabled={busy || !parsed}>
            {verb}
          </button>
        )}
      </div>
    );
  };

  const cartButton = open && listing && (
    <AddToCart
      item={{
        nft: piece.address,
        mint: piece.mint,
        name: piece.name,
        collection: piece.meta.collection,
        image: piece.meta.image,
        plate: piece.meta.plate,
        price: listing.price,
        currency: listing.currency,
        seller: listing.seller,
      }}
    />
  );

  let body: React.ReactNode;
  if (!address) {
    body = (
      <>
        {priceBlock}
        <button className={s.cta} onClick={() => signIn().catch(() => undefined)}>
          Connect a wallet to {open ? "buy" : "continue"}
        </button>
        {cartButton}
      </>
    );
  } else if (isSeller) {
    body = (
      <>
        {priceBlock}
        <p className={s.note}>This is your listing. Change the price, or take the piece back.</p>
        {priceForm("Update price", reprice)}
        <button className={s.ghost} onClick={withdraw} disabled={busy}>
          Withdraw from the market
        </button>
      </>
    );
  } else if (open && listing) {
    const usdPay = listing.currency === "THRUSD";
    const lacking = usdPay && usd && (usd.balance ?? 0n) < BigInt(listing.price);
    body = (
      <>
        {priceBlock}
        <p className={s.note}>
          Sold by {short(listing.seller)}. Settles in one transaction; the piece arrives in your wallet when it lands.
        </p>
        {usdPay && usd?.balance === null ? (
          <button className={s.cta} onClick={openUsdAccount} disabled={busy}>
            Open a THRUSD account to pay
          </button>
        ) : (
          <button className={s.cta} onClick={buy} disabled={busy || Boolean(lacking)}>
            {lacking ? "Not enough THRUSD" : `Buy for ${fromRaw(BigInt(listing.price), listing.currency)} ${listing.currency}`}
          </button>
        )}
        {cartButton}
      </>
    );
  } else if (isOwner) {
    body = piece.transferable ? (
      <>
        {auctionForm && (
          <div className={s.modes} role="radiogroup" aria-label="How to sell">
            <button role="radio" aria-checked={mode === "fixed"} onClick={() => setMode("fixed")}>
              Fixed price
            </button>
            <button role="radio" aria-checked={mode === "auction"} onClick={() => setMode("auction")}>
              Auction
            </button>
          </div>
        )}
        {mode === "auction" && auctionForm ? (
          auctionForm
        ) : (
          <>
            <p className={s.note}>You own this piece. Set a price and it moves onto the shelf.</p>
            {priceForm("List for sale", list)}
          </>
        )}
      </>
    ) : (
      <p className={s.note}>This piece was minted without owner transfers, so it cannot be listed.</p>
    );
  } else {
    body = <p className={s.note}>Not for sale. Held by {short(piece.owner)}.</p>;
  }

  return (
    <div className={s.panel}>
      {body}
      <Status state={state} />
    </div>
  );
}
