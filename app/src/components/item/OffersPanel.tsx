"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { feeFor, fromRaw, toRaw } from "@/chain/amount";
import { collectionProfileAddress, listingAddress, marketConfigAddress, offerAddress } from "@/chain/addresses";
import { acceptOfferIx, cancelOfferIx, makeOfferIx } from "@/chain/instructions";
import { PROGRAM, type Currency } from "@/chain/network";
import type { CollectionOfferView, OfferView } from "@/chain/server";
import { Until } from "@/components/shell/Ago";
import { Avatar } from "@/components/shell/Avatar";
import { Select } from "@/components/shell/Select";
import { short } from "@/lib/format";
import { openUsdAccountCall, useUsdAccount } from "@/wallet/usd";
import { useSession, useTx } from "@/wallet/useSession";
import {
  acceptCollectionOfferCall,
  creationProof,
  nativePayProgram,
  quoted,
  royaltyTarget,
  type TradeConfig,
  type TradeRoyalty,
} from "@/wallet/trade";
import { Status, type TradeListing } from "./TradePanel";
import s from "./OffersPanel.module.css";

type Vault = { address: string; usdAccount: string } | null;
type Clock = { height: string; msPerSlot: number } | null;

const DAY_MS = 86_400_000;
const EXPIRY = [
  { label: "1 day", days: 1 },
  { label: "3 days", days: 3 },
  { label: "7 days", days: 7 },
  { label: "30 days", days: 30 },
  { label: "No expiry", days: 0 },
];

export function OffersPanel({
  piece,
  listing,
  offers,
  collectionOffers = [],
  config,
  royalty,
  vault,
  clock,
}: {
  piece: { address: string; mint: string; owner: string; name: string };
  listing: TradeListing | null;
  offers: OfferView[];
  collectionOffers?: CollectionOfferView[];
  config: TradeConfig | null;
  royalty: TradeRoyalty;
  vault: Vault;
  clock: Clock;
}) {
  const router = useRouter();
  const { address, thru, signIn } = useSession();
  const { state, run, busy, reset } = useTx();
  const [tick, setTick] = useState(0);
  const usd = useUsdAccount(address, config?.usdMint, tick);

  const [currency, setCurrency] = useState<Currency>("THRUSD");
  const [amount, setAmount] = useState("");
  const [days, setDays] = useState(7);
  const [armed, setArmed] = useState<string | null>(null);

  const holder = listing?.open ? listing.seller : piece.owner;
  const isHolder = address === holder;
  const mine = offers.find((o) => o.buyer === address);
  const configAddr = marketConfigAddress();
  const profileAddr = collectionProfileAddress(piece.mint);

  const parsed = (() => {
    try {
      const v = toRaw(amount, currency);
      return v > 0n ? v : null;
    } catch {
      return null;
    }
  })();

  const after = async (sig: string | null) => {
    if (!sig) return;
    await fetch("/api/refresh", { method: "POST", body: JSON.stringify({ nft: piece.address, owner: address }) });
    setTick((n) => n + 1);
    setArmed(null);
    router.refresh();
  };

  if (!config || !vault) {
    return <p className={s.note}>Offers aren&apos;t available on this network yet.</p>;
  }

  const escrowFor = (c: Currency) => (c === "THRU" ? vault.address : vault.usdAccount);

  const place = async () => {
    if (!thru || !address || !parsed) return;
    const offer = offerAddress(piece.address, address);
    const exists = await thru.accounts.get(offer).then(
      () => true,
      () => false,
    );
    const usdPay = currency === "THRUSD";
    const payFrom = usdPay ? usd!.address : address;
    const payProgram = usdPay ? PROGRAM.token : await nativePayProgram(thru, address);
    const expirySlot = days && clock ? BigInt(clock.height) + BigInt(Math.ceil((days * DAY_MS) / Math.max(1, clock.msPerSlot))) : 0n;
    const escrow = escrowFor(currency);

    await after(
      await run({
        program: PROGRAM.market,
        readWrite: [offer, payFrom, escrow, vault.address],
        readOnly: [configAddr, piece.address, piece.mint, payProgram],
        stateUnits: exists ? 0 : 1,
        label: `Offer ${fromRaw(parsed, currency)} ${currency} for ${quoted(piece.name)}`,
        build: async (at) =>
          makeOfferIx(at, {
            currency,
            config: configAddr,
            offer,
            nft: piece.address,
            mint: piece.mint,
            buyer: address,
            payFrom,
            payProgram,
            vault: vault.address,
            escrow,
            price: parsed,
            expirySlot,
            proof: exists ? undefined : await creationProof(thru, offer),
          }),
      }),
    );
  };

  const withdraw = async (o: OfferView) => {
    if (!address) return;
    const refund = o.currency === "THRU" ? address : usd!.address;
    const escrow = escrowFor(o.currency);
    await after(
      await run({
        program: PROGRAM.market,
        readWrite: [o.address, vault.address, escrow, refund],
        readOnly: [configAddr, PROGRAM.token],
        label: `Cancel your offer on ${quoted(piece.name)}`,
        build: (at) => cancelOfferIx(at, { config: configAddr, offer: o.address, vault: vault.address, escrow, refund }),
      }),
    );
  };

  const accept = async (o: OfferView) => {
    if (!address) return;
    const usdPay = o.currency === "THRUSD";
    const payout = usdPay ? usd!.address : address;
    const treasury = usdPay ? config.treasuryUsd : config.treasury;
    const royaltyTo = royaltyTarget(royalty, o.currency, treasury);
    const listed = Boolean(listing?.open);
    const listingRef = listed ? listingAddress(piece.address) : address;
    const escrow = escrowFor(o.currency);

    await after(
      await run({
        program: PROGRAM.market,
        readWrite: [o.address, piece.address, piece.mint, address, listingRef, o.buyer, vault.address, escrow, payout, treasury, royaltyTo],
        readOnly: [configAddr, PROGRAM.nft, PROGRAM.token, profileAddr],
        label: `Accept ${fromRaw(BigInt(o.price), o.currency)} ${o.currency} for ${quoted(piece.name)}`,
        build: (at) =>
          acceptOfferIx(at, {
            config: configAddr,
            offer: o.address,
            nft: piece.address,
            mint: piece.mint,
            seller: address,
            listing: listingRef,
            buyer: o.buyer,
            vault: vault.address,
            escrow,
            payout,
            treasury,
            collection: profileAddr,
            royalty: royaltyTo,
            price: BigInt(o.price),
          }),
      }),
    );
  };

  const sellInto = async (o: CollectionOfferView) => {
    if (!address) return;
    const payout = o.currency === "THRUSD" ? usd!.address : address;
    const call = acceptCollectionOfferCall(
      address,
      { address: piece.address, mint: piece.mint, name: piece.name },
      { address: o.address, buyer: o.buyer, price: BigInt(o.price), currency: o.currency },
      Boolean(listing?.open),
      config,
      royalty,
      vault,
      payout,
    );
    await after(await run(call));
  };

  const netFor = (o: { price: string }) => {
    const p = BigInt(o.price);
    return p - feeFor(p, config.feeBps) - feeFor(p, royalty?.bps ?? 0);
  };

  const needsUsdAccount = usd !== null && usd.balance === null;
  const openUsd = async () => {
    if (thru && address && usd) await after(await run(await openUsdAccountCall(thru, address, config.usdMint, usd.address)));
  };

  return (
    <div className={s.panel}>
      {offers.length ? (
        <ol className={s.list}>
          {offers.map((o) => {
            const own = o.buyer === address;
            const confirming = armed === o.address;
            return (
              <li key={o.address} className={s.row} data-own={own}>
                <span className={s.amount}>
                  {fromRaw(BigInt(o.price), o.currency)} <small>{o.currency}</small>
                </span>
                <Link href={`/u/${o.buyer}`} className={s.who}>
                  <Avatar address={o.buyer} size={20} />
                  {own ? "You" : short(o.buyer)}
                </Link>
                <span className={s.until}>
                  <Until at={o.expiresAt} />
                </span>
                {own ? (
                  <button className={s.small} onClick={() => withdraw(o)} disabled={busy || (o.currency === "THRUSD" && !usd)}>
                    Cancel
                  </button>
                ) : isHolder ? (
                  o.currency === "THRUSD" && needsUsdAccount ? (
                    <button className={s.small} onClick={openUsd} disabled={busy}>
                      Set up THRUSD
                    </button>
                  ) : confirming ? (
                    <button className={`${s.small} ${s.go}`} onClick={() => accept(o)} disabled={busy}>
                      Confirm · {fromRaw(netFor(o), o.currency)}
                    </button>
                  ) : (
                    <button className={s.small} onClick={() => setArmed(o.address)} disabled={busy}>
                      Accept
                    </button>
                  )
                ) : (
                  <span />
                )}
              </li>
            );
          })}
        </ol>
      ) : (
        <p className={s.note}>No offers yet.</p>
      )}
      {collectionOffers.filter((o) => o.buyer !== address || !isHolder).length > 0 && (
        <div className={s.coll}>
          <p className={s.collHead}>Collection offers</p>
          <ol className={s.list}>
            {collectionOffers.slice(0, 4).map((o) => {
              const own = o.buyer === address;
              const confirming = armed === o.address;
              return (
                <li key={o.address} className={s.row} data-own={own}>
                  <span className={s.amount}>
                    {fromRaw(BigInt(o.price), o.currency)} <small>{o.currency}</small>
                  </span>
                  <Link href={`/u/${o.buyer}`} className={s.who}>
                    <Avatar address={o.buyer} size={20} />
                    {own ? "You" : short(o.buyer)}
                    <small>· wants {o.quantity}</small>
                  </Link>
                  <span className={s.until}>
                    <Until at={o.expiresAt} />
                  </span>
                  {isHolder && !own ? (
                    o.currency === "THRUSD" && needsUsdAccount ? (
                      <button className={s.small} onClick={openUsd} disabled={busy}>
                        Set up THRUSD
                      </button>
                    ) : confirming ? (
                      <button className={`${s.small} ${s.go}`} onClick={() => sellInto(o)} disabled={busy}>
                        Confirm · {fromRaw(netFor(o), o.currency)}
                      </button>
                    ) : (
                      <button className={s.small} onClick={() => setArmed(o.address)} disabled={busy}>
                        Sell
                      </button>
                    )
                  ) : (
                    <span />
                  )}
                </li>
              );
            })}
          </ol>
        </div>
      )}
      {armed && isHolder && (
        <p className={s.note}>
          Accepting transfers the item to the buyer and pays you from escrow, after the {config.feeBps / 100}% marketplace fee
          {royalty?.bps ? ` and ${royalty.bps / 100}% creator earnings` : ""}. Select confirm to complete the sale.
        </p>
      )}

      {!address ? (
        <button className={s.ghost} onClick={() => signIn().catch(() => undefined)}>
          Connect wallet to make an offer
        </button>
      ) : !isHolder && !mine ? (
        <div className={s.form}>
          <div className={s.row2}>
            <div className={s.segment} role="radiogroup" aria-label="Offer currency">
              {(["THRUSD", "THRU"] as const).map((c) => (
                <button key={c} role="radio" aria-checked={currency === c} onClick={() => setCurrency(c)} disabled={busy}>
                  {c}
                </button>
              ))}
            </div>
            <input
              className={s.input}
              inputMode="decimal"
              value={amount}
              placeholder="Offer amount"
              onChange={(e) => {
                setAmount(e.target.value);
                if (state.stage === "error") reset();
              }}
              aria-label={`Offer in ${currency}`}
            />
            <Select
              label="Offer expiry"
              className={s.select}
              size="lg"
              value={days}
              onChange={setDays}
              options={EXPIRY.map((e) => ({ value: e.days, label: e.label }))}
            />
          </div>
          <p className={s.note}>
            Your {currency} is held in escrow until the owner accepts or you cancel. You&apos;re only charged once.
            {days > 0 && " Once it expires no one can accept it; cancel it to get your money back."}
          </p>
          {currency === "THRUSD" && needsUsdAccount ? (
            <button className={s.cta} onClick={openUsd} disabled={busy}>
              Set up a THRUSD account first
            </button>
          ) : (
            <button
              className={s.cta}
              onClick={place}
              disabled={busy || !parsed || (currency === "THRUSD" && (usd?.balance ?? 0n) < (parsed ?? 0n))}
            >
              {currency === "THRUSD" && parsed && (usd?.balance ?? 0n) < parsed ? "Not enough THRUSD" : "Make offer"}
            </button>
          )}
        </div>
      ) : null}

      <Status state={state} pending="Confirming on Thru" />
    </div>
  );
}
