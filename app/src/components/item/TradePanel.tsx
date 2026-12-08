"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createInitializeAccountInstruction, deriveTokenAccountAddress, parseTokenAccountData } from "@thru/programs/token";
import { decodeAddress, encodeAddress } from "@thru/sdk/helpers";

import { feeFor, fromRaw, toRaw } from "@/chain/amount";
import { listingAddress, marketConfigAddress } from "@/chain/addresses";
import { buyIx, cancelIx, listIx, repriceIx } from "@/chain/instructions";
import { explorer, PROGRAM, type Currency } from "@/chain/network";
import { short } from "@/lib/format";
import { useSession, useTx, type TxState } from "@/wallet/useSession";
import s from "./TradePanel.module.css";

export type TradeConfig = { feeBps: number; treasury: string; treasuryUsd: string; usdMint: string };
export type TradeListing = { open: boolean; seller: string; payout: string; price: string; currency: Currency };
export type TradePiece = { address: string; mint: string; owner: string; transferable: boolean; name: string };

function Status({ state }: { state: TxState }) {
  if (state.stage === "idle") return null;
  const text =
    state.stage === "sign"
      ? "Confirm in your wallet"
      : state.stage === "submit"
        ? "Settling on betanet"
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

function useUsdAccount(owner: string | null, mint: string, tick: number) {
  const { thru } = useSession();
  const [info, setInfo] = useState<{ address: string; balance: bigint | null } | null>(null);
  useEffect(() => {
    if (!thru || !owner || !mint) return;
    const address = deriveTokenAccountAddress(thru, owner, mint, PROGRAM.token).address;
    let live = true;
    thru.accounts
      .get(address)
      .then((acc) => live && setInfo({ address, balance: parseTokenAccountData(acc).amount }))
      .catch(() => live && setInfo({ address, balance: null }));
    return () => {
      live = false;
    };
  }, [thru, owner, mint, tick]);
  return info;
}

export function TradePanel({ piece, listing, config }: { piece: TradePiece; listing: TradeListing | null; config: TradeConfig | null }) {
  const router = useRouter();
  const { address, thru, signIn } = useSession();
  const { state, run, busy, reset } = useTx();
  const [tick, setTick] = useState(0);
  const usd = useUsdAccount(address, config?.usdMint ?? "", tick);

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
    const proof = (await thru.proofs.generate({ address: usd.address, proofType: 1 })).proof;
    const sig = await run({
      program: PROGRAM.token,
      readWrite: [usd.address],
      readOnly: [config.usdMint],
      stateUnits: 1,
      label: "Open a THRUSD account",
      build: (at) =>
        createInitializeAccountInstruction({
          tokenAccountBytes: decodeAddress(usd.address),
          mintAccountBytes: decodeAddress(config.usdMint),
          ownerAccountBytes: decodeAddress(address),
          seedBytes: new Uint8Array(32),
          stateProof: proof,
        })({ getAccountIndex: (bytes: Uint8Array) => at(encodeAddress(bytes)) }),
    });
    await after(sig);
  };

  const payoutFor = (c: Currency) => (c === "THRU" ? address! : usd?.address ?? "");

  const list = async () => {
    if (!thru || !address || !config || !parsed) return setInputError("Enter a price above zero.");
    setInputError(null);
    const existing = await thru.accounts.get(listingAddr).then(() => true, () => false);
    const proof = existing ? undefined : (await thru.proofs.generate({ address: listingAddr, proofType: 1 })).proof;
    const payout = payoutFor(currency);
    const sig = await run({
      program: PROGRAM.market,
      readWrite: [listingAddr, piece.address, piece.mint],
      readOnly: [configAddr, PROGRAM.nft, payout],
      stateUnits: existing ? 0 : 1,
      label: `List ${piece.name} for ${fromRaw(parsed, currency)} ${currency}`,
      build: (at) =>
        listIx(at, { currency, config: configAddr, listing: listingAddr, nft: piece.address, mint: piece.mint, payout, price: parsed, proof }),
    });
    await after(sig);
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
    const sig = await run({
      program: PROGRAM.market,
      readWrite: [listingAddr, piece.address, piece.mint, address],
      readOnly: [PROGRAM.nft],
      label: `Withdraw ${piece.name}`,
      build: (at) => cancelIx(at, { listing: listingAddr, nft: piece.address, mint: piece.mint, seller: address }),
    });
    await after(sig);
  };

  const buy = async () => {
    if (!thru || !address || !config || !listing) return;
    const price = BigInt(listing.price);
    const usdPay = listing.currency === "THRUSD";
    let payProgram: string = PROGRAM.token;
    let payFrom = usd?.address ?? "";
    let treasury = config.treasuryUsd;

    if (!usdPay) {
      const me = await thru.accounts.get(address);
      payProgram = me.meta?.owner?.toThruFmt() === PROGRAM.eoa ? PROGRAM.eoa : PROGRAM.wallet;
      payFrom = address;
      treasury = config.treasury;
    }

    const sig = await run({
      program: PROGRAM.market,
      readWrite: [listingAddr, piece.address, piece.mint, address, payFrom, listing.payout, treasury],
      readOnly: [configAddr, PROGRAM.nft, payProgram],
      label: `Buy ${piece.name} for ${fromRaw(price, listing.currency)} ${listing.currency}`,
      build: (at) =>
        buyIx(at, {
          currency: listing.currency,
          config: configAddr,
          listing: listingAddr,
          nft: piece.address,
          mint: piece.mint,
          buyer: address,
          payFrom,
          payout: listing.payout,
          treasury,
          payProgram,
          price,
        }),
    });
    await after(sig);
  };

  if (!config) {
    return <div className={s.panel}><p className={s.note}>The market is not configured on this network yet.</p></div>;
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
            You receive {fromRaw(parsed - feeFor(parsed, config.feeBps), currency, 9)} {currency} after the{" "}
            {config.feeBps / 100}% market fee.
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

  let body: React.ReactNode;
  if (!address) {
    body = (
      <>
        {priceBlock}
        <button className={s.cta} onClick={() => signIn().catch(() => undefined)}>
          Connect a wallet to {open ? "buy" : "continue"}
        </button>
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
      </>
    );
  } else if (isOwner) {
    body = piece.transferable ? (
      <>
        <p className={s.note}>You own this piece. Set a price and it moves onto the shelf.</p>
        {priceForm("List for sale", list)}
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
