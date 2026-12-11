"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { fromRaw, toRaw } from "@/chain/amount";
import { collectionOfferAddress } from "@/chain/addresses";
import type { Currency } from "@/chain/network";
import type { CollectionOfferView } from "@/chain/server";
import { Status } from "@/components/item/TradePanel";
import { Until } from "@/components/shell/Ago";
import { Avatar } from "@/components/shell/Avatar";
import { Popover } from "@/components/shell/Popover";
import { short } from "@/lib/format";
import { openUsdAccountCall, useUsdAccount } from "@/wallet/usd";
import { useSession, useTx } from "@/wallet/useSession";
import { cancelCollectionOfferCall, collectionOfferCall, type Vault } from "@/wallet/trade";
import a from "@/components/shell/actions.module.css";
import { Select } from "@/components/shell/Select";
import s from "./CollectionOffers.module.css";

export type MarketBits = { usdMint: string | null; vault: Vault | null; clock: { height: string; msPerSlot: number } | null };

const DAY_MS = 86_400_000;
const DURATIONS = [
  { label: "1 day", days: 1 },
  { label: "7 days", days: 7 },
  { label: "30 days", days: 30 },
  { label: "No end date", days: 0 },
];

const expiryFor = (days: number, clock: MarketBits["clock"]) =>
  days && clock ? BigInt(clock.height) + BigInt(Math.ceil((days * DAY_MS) / Math.max(1, clock.msPerSlot))) : 0n;

function useAfter(mint: string, owner: string | null) {
  const router = useRouter();
  return async (sig: string | null) => {
    if (!sig) return false;
    await fetch("/api/refresh", { method: "POST", body: JSON.stringify({ mint, owner }) }).catch(() => undefined);
    router.refresh();
    return true;
  };
}

/** A collection offer: money for any one piece (or several) of this collection, held in escrow until someone sells. */
export function MakeCollectionOffer({ mint, name, market, offers }: { mint: string; name: string; market: MarketBits; offers: CollectionOfferView[] }) {
  const { address } = useSession();
  if (!market.vault || !market.usdMint) return null;
  const mine = offers.find((o) => o.buyer === address) ?? null;
  return (
    <Popover
      label={`Make a collection offer on ${name}`}
      className={a.action}
      button={
        <>
          <svg viewBox="0 0 20 20" width="15" height="15" aria-hidden>
            <path d="M3 6.5h14v9H3zM6 6.5V4.5h8v2M10 9.5v3M8.5 11h3" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" />
          </svg>
          {mine ? "Your collection offer" : "Make collection offer"}
        </>
      }
    >
      {(close) =>
        mine ? (
          <div className={a.form}>
            <p className={a.title}>Your collection offer</p>
            <p className={a.note}>
              {fromRaw(BigInt(mine.price), mine.currency)} {mine.currency} each, for {mine.quantity} more {mine.quantity === "1" ? "item" : "items"}. To change it, cancel it
              under Offers below and make a new one.
            </p>
          </div>
        ) : (
          <OfferForm mint={mint} name={name} market={market} close={close} />
        )
      }
    </Popover>
  );
}

function OfferForm({ mint, name, market, close }: { mint: string; name: string; market: MarketBits; close: () => void }) {
  const { address, thru, signIn } = useSession();
  const { state, run, busy, reset } = useTx();
  const [tick, setTick] = useState(0);
  const usd = useUsdAccount(address, market.usdMint, tick);
  const after = useAfter(mint, address);
  const [currency, setCurrency] = useState<Currency>("THRUSD");
  const [amount, setAmount] = useState("");
  const [count, setCount] = useState("1");
  const [days, setDays] = useState(7);

  const price = (() => {
    try {
      const v = toRaw(amount, currency);
      return v > 0n ? v : null;
    } catch {
      return null;
    }
  })();
  const quantity = /^\d+$/.test(count) && Number(count) >= 1 && Number(count) <= 50 ? BigInt(count) : null;
  const total = price && quantity ? price * quantity : null;
  const tooLittle = currency === "THRUSD" && total !== null && (usd?.balance ?? 0n) < total;
  const needsUsd = currency === "THRUSD" && usd !== null && usd.balance === null;

  if (!address) {
    return (
      <div className={a.form}>
        <p className={a.title}>Make a collection offer</p>
        <p className={a.note}>Offer on any item in {name}. The first owner to accept sells you one.</p>
        <button className={a.primary} onClick={() => signIn().catch(() => undefined)}>
          Connect wallet
        </button>
      </div>
    );
  }

  const place = async () => {
    if (!thru || !price || !quantity || !market.vault) return;
    const call = await collectionOfferCall(
      thru,
      address,
      { mint, name },
      { currency, price, quantity, expirySlot: expiryFor(days, market.clock) },
      market.vault,
      usd?.address ?? null,
    );
    if (await after(await run(call))) setTimeout(close, 900);
  };

  return (
    <form
      className={a.form}
      onSubmit={(e) => {
        e.preventDefault();
        place();
      }}
    >
      <div>
        <p className={a.title}>Make a collection offer</p>
        <p className={a.note}>
          Offer on any item in {name}. Owners can accept it straight away, and each one who does sells you one item. Your {currency} waits in escrow until then, or until you
          cancel. Once it expires no one can accept it; cancel it to get back what&apos;s left.
        </p>
      </div>
      <div className={s.seg} role="radiogroup" aria-label="Currency">
        {(["THRUSD", "THRU"] as const).map((c) => (
          <button type="button" key={c} role="radio" aria-checked={currency === c} onClick={() => setCurrency(c)} disabled={busy}>
            {c}
          </button>
        ))}
      </div>
      <div className={s.two}>
        <label className={a.field}>
          <span>Price per item</span>
          <input
            inputMode="decimal"
            value={amount}
            placeholder="0.00"
            onChange={(e) => {
              setAmount(e.target.value);
              if (state.stage === "error") reset();
            }}
          />
        </label>
        <label className={a.field}>
          <span>Quantity</span>
          <input inputMode="numeric" value={count} onChange={(e) => setCount(e.target.value.replace(/\D/g, "").slice(0, 2))} aria-invalid={!quantity} />
        </label>
      </div>
      <div className={a.field}>
        <span>Expires</span>
        <Select label="Expires" value={days} onChange={setDays} options={DURATIONS.map((d) => ({ value: d.days, label: d.label }))} />
      </div>
      {total !== null && (
        <p className={s.total}>
          <span>Held in escrow</span>
          <b>
            {fromRaw(total, currency)} {currency}
          </b>
        </p>
      )}
      {needsUsd ? (
        <button
          type="button"
          className={a.primary}
          disabled={busy}
          onClick={async () => {
            if (thru && usd && market.usdMint && (await run(openUsdAccountCall(thru, address, market.usdMint, usd.address)))) setTick((t) => t + 1);
          }}
        >
          Set up a THRUSD account first
        </button>
      ) : (
        <button type="submit" className={a.primary} disabled={busy || !price || !quantity || tooLittle}>
          {tooLittle ? `Not enough ${currency}` : quantity && quantity > 1n ? `Offer on ${quantity} items` : "Make offer"}
        </button>
      )}
      <Status state={state} />
    </form>
  );
}

/** Every open collection offer, best first, with a way to withdraw your own. */
export function CollectionOffers({ mint, name, offers, market }: { mint: string; name: string; offers: CollectionOfferView[]; market: MarketBits }) {
  const { address } = useSession();
  const { state, run, busy } = useTx();
  const usd = useUsdAccount(address, market.usdMint);
  const after = useAfter(mint, address);

  const cancel = async (o: CollectionOfferView) => {
    if (!address || !market.vault) return;
    const refund = o.currency === "THRU" ? address : usd?.address;
    if (!refund) return;
    await after(await run(cancelCollectionOfferCall({ address: collectionOfferAddress(mint, address), currency: o.currency }, name, market.vault, refund)));
  };

  if (!offers.length) {
    return (
      <div className={s.empty}>
        <p>No collection offers yet.</p>
        <span>A collection offer buys any item from {name}. The first owners to accept it sell into it.</span>
      </div>
    );
  }

  return (
    <div className={s.table} role="table" aria-label="Collection offers">
      <div className={s.head} role="row">
        <span>Price per item</span>
        <span>Wanted</span>
        <span>Total</span>
        <span>From</span>
        <span>Expires</span>
        <span />
      </div>
      {offers.map((o) => {
        const own = o.buyer === address;
        const left = BigInt(o.quantity);
        return (
          <div key={o.address} className={s.row} role="row" data-own={own || undefined}>
            <b>
              {fromRaw(BigInt(o.price), o.currency)} <small>{o.currency}</small>
            </b>
            <span>
              {o.quantity}
              {o.filled !== "0" && <small> · {o.filled} filled</small>}
            </span>
            <span>
              {fromRaw(BigInt(o.price) * left, o.currency)} <small>{o.currency}</small>
            </span>
            <Link href={`/u/${o.buyer}`} className={s.who}>
              <Avatar address={o.buyer} size={20} />
              {own ? "You" : short(o.buyer)}
            </Link>
            <span className={s.until}>
              <Until at={o.expiresAt} open="No end date" />
            </span>
            {own ? (
              <button className={s.small} onClick={() => cancel(o)} disabled={busy || (o.currency === "THRUSD" && !usd)}>
                Cancel
              </button>
            ) : (
              <span />
            )}
          </div>
        );
      })}
      <Status state={state} />
    </div>
  );
}
