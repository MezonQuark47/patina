"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { feeFor, fromRaw, toRaw } from "@/chain/amount";
import { explorer, type Currency } from "@/chain/network";
import type { PieceMeta } from "@/chain/metadata";
import { AddToCart } from "@/components/cart/AddToCart";
import { Until } from "@/components/shell/Ago";
import { Select } from "@/components/shell/Select";
import { short } from "@/lib/format";
import { buyCall, listCall, repriceCall, withdrawCall, type TradeConfig, type TradeRoyalty } from "@/wallet/trade";
import { openUsdAccountCall, useUsdAccount } from "@/wallet/usd";
import { useSession, useTx, type TxState } from "@/wallet/useSession";
import s from "./TradePanel.module.css";

export type TradeListing = {
  open: boolean;
  seller: string;
  payout: string;
  price: string;
  currency: Currency;
  expirySlot: string;
  expiresAt: number | null;
  /** Past its end date: still holding the piece, but nobody can buy it. */
  lapsed: boolean;
};

export type ChainClock = { height: string; msPerSlot: number } | null;

const DAY_MS = 86_400_000;
/** -1 keeps a listing's current end date when its price changes. */
const DURATIONS = [
  { label: "1 day", days: 1 },
  { label: "7 days", days: 7 },
  { label: "1 month", days: 30 },
  { label: "3 months", days: 90 },
  { label: "No end date", days: 0 },
];

export const slotIn = (days: number, clock: ChainClock) =>
  days > 0 && clock ? BigInt(clock.height) + BigInt(Math.ceil((days * DAY_MS) / Math.max(1, clock.msPerSlot))) : 0n;
export type TradePiece = { address: string; mint: string; owner: string; transferable: boolean; name: string; meta: PieceMeta };

export function Status({ state, pending = "Confirming on Thru" }: { state: TxState; pending?: string }) {
  if (state.stage === "idle") return null;
  const text =
    state.stage === "sign"
      ? "Confirm in your wallet"
      : state.stage === "submit"
        ? pending
        : state.stage === "done"
          ? "Confirmed"
          : state.message;
  const sig = state.stage === "done" || state.stage === "error" ? state.signature : undefined;
  return (
    <p className={s.status} data-stage={state.stage} role="status">
      <span className={s.pip} />
      {text}
      {sig && (
        <a href={explorer.tx(sig)} target="_blank" rel="noreferrer">
          View transaction ↗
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
  clock,
  auctionForm,
}: {
  piece: TradePiece;
  listing: TradeListing | null;
  config: TradeConfig | null;
  royalty: TradeRoyalty;
  clock: ChainClock;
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
  const lapsed = Boolean(listing?.open && listing.lapsed);
  const keeps = Boolean(listing?.open && !listing.lapsed && listing.expirySlot !== "0");
  const [days, setDays] = useState(keeps ? -1 : 30);
  const expiry = () => (days === -1 && listing ? BigInt(listing.expirySlot) : slotIn(days, clock));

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
    await after(await run(await listCall(thru, piece, parsed, currency, payoutFor(currency), expiry())));
  };

  const reprice = async () => {
    if (!config || !parsed) return setInputError("Enter a price above zero.");
    setInputError(null);
    await after(await run(repriceCall(piece, parsed, currency, payoutFor(currency), expiry())));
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
        <p className={s.note}>Trading isn&apos;t available on this network yet.</p>
      </div>
    );
  }

  const priceBlock = open && listing && (
    <div className={s.price}>
      <span className={s.k}>Current price</span>
      <span className={s.figure}>{fromRaw(BigInt(listing.price), listing.currency)}</span>
      <span className={s.unit}>{listing.currency}</span>
      {listing.expiresAt !== null && (
        <span className={s.ends} data-lapsed={lapsed || undefined}>
          {lapsed ? "Listing expired" : <>Listing ends <Until at={listing.expiresAt} open="" /></>}
        </span>
      )}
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
            You&apos;ll receive {fromRaw(parsed - feeFor(parsed, config.feeBps) - feeFor(parsed, royalty?.bps ?? 0), currency, 9)} {currency}{" "}
            after the {config.feeBps / 100}% marketplace fee
            {royalty?.bps ? ` and ${royalty.bps / 100}% creator earnings` : ""}.
          </p>
        )}
        {inputError && <p className={s.warn}>{inputError}</p>}
        {needsUsd ? (
          <button className={s.cta} onClick={openUsdAccount} disabled={busy}>
            Set up a THRUSD account first
          </button>
        ) : (
          <button className={s.cta} onClick={action} disabled={busy || !parsed}>
            {verb}
          </button>
        )}
      </div>
    );
  };

  const durationField = (
    <div className={s.duration}>
      <span>Listing ends after</span>
      <Select
        label="Listing ends after"
        className={s.durationPick}
        size="sm"
        value={days}
        onChange={setDays}
        disabled={busy}
        options={[...(keeps ? [{ value: -1, label: "Keep the current end date" }] : []), ...DURATIONS.map((d) => ({ value: d.days, label: d.label }))]}
      />
    </div>
  );

  const cartButton = open && listing && (
    <AddToCart
      item={{
        nft: piece.address,
        mint: piece.mint,
        name: piece.name,
        collection: piece.meta.collection,
        image: piece.meta.image,
        media: piece.meta.media ?? null,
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
          {open ? "Connect wallet to buy" : "Connect wallet"}
        </button>
        {cartButton}
      </>
    );
  } else if (isSeller) {
    body = (
      <>
        {priceBlock}
        <p className={s.note}>
          {lapsed
            ? "Your listing has expired, so nobody can buy it. Set a price and end date to put it back on sale, or cancel to take the item back."
            : "You listed this item. Edit the price or end date, or cancel the listing."}
        </p>
        {durationField}
        {priceForm(lapsed ? "Relist" : "Save changes", reprice)}
        <button className={s.ghost} onClick={withdraw} disabled={busy}>
          Cancel listing
        </button>
      </>
    );
  } else if (open && listing && lapsed) {
    body = (
      <>
        {priceBlock}
        <p className={s.note}>This listing has expired. It can be bought again once {short(listing.seller)} relists it; until then you can make an offer.</p>
      </>
    );
  } else if (open && listing) {
    const usdPay = listing.currency === "THRUSD";
    const lacking = usdPay && usd && (usd.balance ?? 0n) < BigInt(listing.price);
    body = (
      <>
        {priceBlock}
        <p className={s.note}>
          Listed by {short(listing.seller)}. The NFT and your payment settle together in one transaction.
        </p>
        {usdPay && usd?.balance === null ? (
          <button className={s.cta} onClick={openUsdAccount} disabled={busy}>
            Set up a THRUSD account to pay
          </button>
        ) : (
          <button className={s.cta} onClick={buy} disabled={busy || Boolean(lacking)}>
            {lacking ? "Not enough THRUSD" : "Buy now"}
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
            <p className={s.note}>You own this item. Set a price to list it for sale.</p>
            {durationField}
            {priceForm("List for sale", list)}
          </>
        )}
      </>
    ) : (
      <p className={s.note}>This item was minted as non-transferable, so it can&apos;t be listed.</p>
    );
  } else {
    body = <p className={s.note}>Not listed for sale. Owned by {short(piece.owner)}.</p>;
  }

  return (
    <div className={s.panel}>
      {body}
      <Status state={state} />
    </div>
  );
}
