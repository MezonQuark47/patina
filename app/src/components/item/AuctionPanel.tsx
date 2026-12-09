"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore } from "react";

import { feeFor, fromRaw, toRaw } from "@/chain/amount";
import { explorer, type Currency } from "@/chain/network";
import { Ago } from "@/components/shell/Ago";
import { Avatar } from "@/components/shell/Avatar";
import { short } from "@/lib/format";
import {
  auctionCall,
  bidPlan,
  cancelAuctionCall,
  settlePlan,
  type PieceRef,
  type Plan,
  type TradeConfig,
  type TradeRoyalty,
  type Vault,
} from "@/wallet/trade";
import { openUsdAccountCall, useUsdAccount } from "@/wallet/usd";
import { useSession, useTx } from "@/wallet/useSession";
import { Status } from "./TradePanel";
import t from "./TradePanel.module.css";
import s from "./AuctionPanel.module.css";

export type AuctionInfo = {
  seller: string;
  payout: string;
  currency: Currency;
  stepBps: number;
  reserve: string;
  bid: string;
  bids: string;
  bidder: string | null;
  refund: string | null;
  next: string;
  endsAt: number | null;
  ended: boolean;
  /** False once the collection's authority has taken the piece back out. */
  held: boolean;
};

export type BidMark = { signature: string; actor: string | null; price: string | null; at: number | null };

type Clock = { height: string; msPerSlot: number } | null;

const everySecond = (tick: () => void) => {
  const id = setInterval(tick, 1_000);
  return () => clearInterval(id);
};
const nowSecond = () => Math.floor(Date.now() / 1_000) * 1_000;
const noClock = () => null;

/** Wall time, ticking once a second in the browser and absent on the server. */
function useNow() {
  return useSyncExternalStore(everySecond, nowSecond, noClock);
}

function remaining(ms: number) {
  const total = Math.max(0, Math.floor(ms / 1_000));
  const d = Math.floor(total / 86_400);
  const h = Math.floor((total % 86_400) / 3_600);
  const m = Math.floor((total % 3_600) / 60);
  const sec = total % 60;
  if (d) return `${d}d ${h}h ${m}m`;
  if (h) return `${h}h ${m}m ${String(sec).padStart(2, "0")}s`;
  return `${m}m ${String(sec).padStart(2, "0")}s`;
}

export function AuctionPanel({
  piece,
  auction,
  config,
  royalty,
  vault,
  history,
}: {
  piece: PieceRef;
  auction: AuctionInfo;
  config: TradeConfig | null;
  royalty: TradeRoyalty;
  vault: Vault | null;
  history: BidMark[];
}) {
  const router = useRouter();
  const now = useNow();
  const { address, thru, signIn } = useSession();
  const { state, run, busy, reset } = useTx();
  const [tick, setTick] = useState(0);
  const usd = useUsdAccount(address, config?.usdMint, tick);
  const [amount, setAmount] = useState(fromRaw(BigInt(auction.next), auction.currency, 9).replace(/,/g, ""));

  const { currency } = auction;
  const bid = BigInt(auction.bid);
  const next = BigInt(auction.next);
  const closed = auction.ended || (now !== null && auction.endsAt !== null && now >= auction.endsAt);
  const isSeller = address === auction.seller;
  const leading = Boolean(address) && address === auction.bidder;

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
    router.refresh();
  };

  if (!config || !vault) {
    return (
      <div className={t.panel}>
        <p className={t.note}>Auctions open once the market vault is set up on this network.</p>
      </div>
    );
  }

  const usdPay = currency === "THRUSD";
  const needsUsd = usdPay && usd !== null && usd.balance === null;
  const lacking = usdPay && parsed !== null && (usd?.balance ?? 0n) < parsed;
  const tooLow = parsed !== null && parsed < next;

  // Someone else's missing THRUSD account is opened first; that costs one extra approval and is rare.
  const runPlan = async (plan: Plan) => {
    if (!thru) return null;
    for (const open of plan.opens) {
      if (!(await run(openUsdAccountCall(thru, open.owner, config.usdMint, open.account)))) return null;
    }
    return run(plan.call);
  };

  const placeBid = async () => {
    if (!thru || !address || !parsed || tooLow) return;
    const terms = { currency, bidder: auction.bidder, refund: auction.refund };
    await after(await runPlan(await bidPlan(thru, address, piece, terms, parsed, vault, config, usd?.address ?? null)));
  };
  const settle = async () => {
    if (!thru) return;
    await after(await runPlan(await settlePlan(thru, piece, auction, config, royalty, vault)));
  };
  const callOff = async () => {
    if (address) await after(await run(cancelAuctionCall(address, piece)));
  };
  const openUsd = async () => {
    if (thru && address && usd) await after(await run(await openUsdAccountCall(thru, address, config.usdMint, usd.address)));
  };

  const net = bid - feeFor(bid, config.feeBps) - feeFor(bid, royalty?.bps ?? 0);

  let action: React.ReactNode;
  if (!auction.held && !closed) {
    action = (
      <p className={t.warn}>
        The collection&rsquo;s authority has taken this piece back out of the auction, which its mint authority can do to
        any piece it issued. Bidding is pointless now: once the clock runs out, settling returns the leading bid in full.
      </p>
    );
  } else if (closed && !auction.held) {
    action = (
      <>
        <p className={t.note}>
          The piece left the auction before it closed, so nothing can be sold.{" "}
          {bid ? "Settling returns the leading bid in full; the market settles it on its own shortly." : "Settling just closes it."}
        </p>
        {address && (
          <button className={t.cta} onClick={settle} disabled={busy}>
            {bid ? "Refund the leading bid" : "Close the auction"}
          </button>
        )}
      </>
    );
  } else if (closed) {
    const verb = !bid
      ? isSeller
        ? "Take the piece back"
        : "Return it to the seller"
      : leading
        ? "Claim the piece"
        : isSeller
          ? `Collect ${fromRaw(net, currency)} ${currency}`
          : "Settle the auction";
    action = (
      <>
        <p className={t.note}>
          {bid
            ? `Bidding has closed. ${leading ? "You won." : `${short(auction.bidder!)} won.`} Anyone can settle it: the piece goes to the winner and the seller is paid from the vault, less the ${config.feeBps / 100}% fee${royalty?.bps ? ` and ${royalty.bps / 100}% royalty` : ""}.`
            : "Bidding closed without a bid. Settling sends the piece back to its seller."}
        </p>
        {address ? (
          <button className={t.cta} onClick={settle} disabled={busy}>
            {verb}
          </button>
        ) : (
          <button className={t.cta} onClick={() => signIn().catch(() => undefined)}>
            Connect to settle
          </button>
        )}
      </>
    );
  } else if (!address) {
    action = (
      <button className={t.cta} onClick={() => signIn().catch(() => undefined)}>
        Connect a wallet to bid
      </button>
    );
  } else if (isSeller) {
    action = bid ? (
      <p className={t.note}>
        Your auction. With a bid in, it runs to the close; you would receive {fromRaw(net, currency)} {currency} at the
        current price.
      </p>
    ) : (
      <>
        <p className={t.note}>Your auction. Until someone bids you can call it off and the piece comes straight back.</p>
        <button className={t.ghost} onClick={callOff} disabled={busy}>
          Call off the auction
        </button>
      </>
    );
  } else {
    action = (
      <div className={t.form}>
        <div className={t.row}>
          <input
            className={t.amount}
            inputMode="decimal"
            value={amount}
            onChange={(e) => {
              setAmount(e.target.value);
              if (state.stage === "error") reset();
            }}
            aria-label={`Bid in ${currency}`}
          />
          <span className={s.cur}>{currency}</span>
        </div>
        <p className={t.note}>
          {bid ? `At least ${fromRaw(next, currency, 9)} ${currency}, ${auction.stepBps / 100}% over the leading bid.` : `The reserve is ${fromRaw(next, currency, 9)} ${currency}.`}{" "}
          Your bid waits in the market vault and comes straight back if someone outbids you.
        </p>
        {tooLow && <p className={t.warn}>That does not clear {fromRaw(next, currency, 9)} {currency}.</p>}
        {needsUsd ? (
          <button className={t.cta} onClick={openUsd} disabled={busy}>
            Open a THRUSD account to bid
          </button>
        ) : (
          <button className={t.cta} onClick={placeBid} disabled={busy || !parsed || tooLow || lacking}>
            {lacking ? "Not enough THRUSD" : leading ? "Raise your bid" : `Bid ${parsed ? fromRaw(parsed, currency) : ""} ${currency}`}
          </button>
        )}
      </div>
    );
  }

  return (
    <div className={t.panel}>
      <div className={t.price}>
        <span className={t.k}>{bid ? (closed ? "Winning bid" : "Leading bid") : "Reserve"}</span>
        <span className={t.figure}>{fromRaw(bid || BigInt(auction.reserve), currency)}</span>
        <span className={t.unit}>{currency}</span>
      </div>

      <dl className={s.lot}>
        <div>
          <dt>{closed ? "Closed" : "Closes in"}</dt>
          <dd className={s.clock} data-late={!closed && now !== null && auction.endsAt !== null && auction.endsAt - now < 120_000}>
            {closed ? (auction.endsAt ? <Ago at={auction.endsAt} /> : "—") : now === null || auction.endsAt === null ? "…" : remaining(auction.endsAt - now)}
          </dd>
        </div>
        <div>
          <dt>Bids</dt>
          <dd>{auction.bids}</dd>
        </div>
        <div>
          <dt>{closed ? "Winner" : "Leader"}</dt>
          <dd>
            {auction.bidder ? (
              <Link href={`/u/${auction.bidder}`} className={s.who}>
                <Avatar address={auction.bidder} size={18} />
                {leading ? "You" : short(auction.bidder)}
              </Link>
            ) : (
              "No bids yet"
            )}
          </dd>
        </div>
      </dl>

      {action}
      {!closed && <p className={s.fine}>A bid in the final minute pushes the close back by about a minute.</p>}
      <Status state={state} pending="Writing to betanet" />

      {history.length > 0 && (
        <ol className={s.ladder} aria-label="Bids">
          {history.map((b) => (
            <li key={b.signature}>
              <span className={s.amt}>
                {b.price ? fromRaw(BigInt(b.price), currency) : "—"} <small>{currency}</small>
              </span>
              <span className={s.by}>{b.actor ? (b.actor === address ? "You" : short(b.actor)) : "—"}</span>
              <a href={explorer.tx(b.signature)} target="_blank" rel="noreferrer" className={s.when}>
                <Ago at={b.at} />
              </a>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

const LENGTHS = [
  { label: "1 hour", ms: 3_600_000 },
  { label: "1 day", ms: 86_400_000 },
  { label: "3 days", ms: 3 * 86_400_000 },
  { label: "7 days", ms: 7 * 86_400_000 },
];
const STEP_BPS = 500;

/** The owner's side: put a held piece up for auction instead of listing it at a fixed price. */
export function StartAuction({
  piece,
  config,
  royalty,
  clock,
}: {
  piece: PieceRef;
  config: TradeConfig;
  royalty: TradeRoyalty;
  clock: Clock;
}) {
  const router = useRouter();
  const { address, thru } = useSession();
  const { state, run, busy, reset } = useTx();
  const [tick, setTick] = useState(0);
  const usd = useUsdAccount(address, config.usdMint, tick);
  const [currency, setCurrency] = useState<Currency>("THRUSD");
  const [reserve, setReserve] = useState("");
  const [length, setLength] = useState(LENGTHS[1].ms);

  const parsed = (() => {
    try {
      const v = toRaw(reserve, currency);
      return v > 0n ? v : null;
    } catch {
      return null;
    }
  })();

  const needsUsd = currency === "THRUSD" && usd !== null && usd.balance === null;
  const msPerSlot = Math.max(1, clock?.msPerSlot ?? 150);
  const durationSlots = BigInt(Math.min(20_000_000, Math.max(60, Math.ceil(length / msPerSlot))));

  const start = async () => {
    if (!thru || !address || !parsed) return;
    const payout = currency === "THRU" ? address : (usd?.address ?? "");
    const sig = await run(await auctionCall(thru, piece, { currency, reserve: parsed, stepBps: STEP_BPS, durationSlots, payout }));
    if (!sig) return;
    await fetch("/api/refresh", { method: "POST", body: JSON.stringify({ nft: piece.address, owner: address }) });
    router.refresh();
  };
  const openUsd = async () => {
    if (thru && address && usd && (await run(await openUsdAccountCall(thru, address, config.usdMint, usd.address)))) setTick((n) => n + 1);
  };

  return (
    <div className={t.form}>
      <div className={t.row}>
        <div className={t.segment} role="radiogroup" aria-label="Currency">
          {(["THRUSD", "THRU"] as const).map((c) => (
            <button key={c} role="radio" aria-checked={currency === c} onClick={() => setCurrency(c)} disabled={busy}>
              {c}
            </button>
          ))}
        </div>
        <input
          className={t.amount}
          inputMode="decimal"
          value={reserve}
          placeholder="Reserve"
          onChange={(e) => {
            setReserve(e.target.value);
            if (state.stage === "error") reset();
          }}
          aria-label={`Reserve in ${currency}`}
        />
      </div>
      <div className={s.lengths} role="radiogroup" aria-label="Auction length">
        {LENGTHS.map((l) => (
          <button key={l.ms} role="radio" aria-checked={length === l.ms} onClick={() => setLength(l.ms)} disabled={busy}>
            {l.label}
          </button>
        ))}
      </div>
      <p className={t.note}>
        The piece moves into its auction account. The first bid has to meet the reserve and each one after it clears the last by{" "}
        {STEP_BPS / 100}%. When it closes, the winner gets the piece and you get the price less the {config.feeBps / 100}% fee
        {royalty?.bps ? ` and ${royalty.bps / 100}% royalty` : ""}. Until the first bid you can call it off.
      </p>
      {needsUsd ? (
        <button className={t.cta} onClick={openUsd} disabled={busy}>
          Open a THRUSD account first
        </button>
      ) : (
        <button className={t.cta} onClick={start} disabled={busy || !parsed}>
          Start the auction
        </button>
      )}
      <Status state={state} pending="Writing to betanet" />
    </div>
  );
}
