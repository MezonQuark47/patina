"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { fromRaw, toRaw } from "@/chain/amount";
import type { Drop } from "@/chain/accounts";
import type { DropTerms } from "@/chain/instructions";
import { plateTemplate } from "@/chain/metadata";
import { PIECES_PER_COLLECTION, type Currency } from "@/chain/network";
import { StepLabel } from "@/components/shell/StepLabel";
import { parseAddresses } from "@/lib/address";
import { useBatch, type Step } from "@/wallet/batch";
import { allowlistCalls, dropCall, openUsdAccountCall, readAllowlist, readDrop } from "@/wallet/trade";
import { useUsdAccount } from "@/wallet/usd";
import { useSession } from "@/wallet/useSession";
import s from "./Studio.module.css";

const HOUR = 3_600_000;
const DAY = 24 * HOUR;
const ALLOW_WINDOWS = [
  { label: "1 hour", ms: HOUR },
  { label: "6 hours", ms: 6 * HOUR },
  { label: "1 day", ms: DAY },
  { label: "3 days", ms: 3 * DAY },
];
/** In the edit form: leave this part of the schedule as the drop has it. */
const KEEP = -1;

const RUNS = [
  { label: "Until sold out", ms: 0 },
  { label: "1 day", ms: DAY },
  { label: "3 days", ms: 3 * DAY },
  { label: "7 days", ms: 7 * DAY },
  { label: "30 days", ms: 30 * DAY },
];

/** `upload` puts a picked file on IPFS and returns the address to mint with. */
export type DropArtwork = { mode: "plate" | "url" | "file"; seed: string; title: string; url: string; upload: () => Promise<string> };
type Clock = { msPerSlot: number } | null;

/** "2025-06-01T18:30" in the browser's own time zone, for a datetime-local input. */
const localInput = (ms: number) => {
  const d = new Date(ms - new Date(ms).getTimezoneOffset() * 60_000);
  return d.toISOString().slice(0, 16);
};

export function LaunchDrop({
  collection,
  artwork,
  usdMint,
  clock,
  onLaunched,
}: {
  collection: { address: string; label: string; hasProfile: boolean; inDrop: boolean; nextId: string };
  artwork: DropArtwork;
  usdMint: string | null;
  clock: Clock;
  onLaunched: () => void;
}) {
  const { address, thru } = useSession();
  const batch = useBatch();
  const [existing, setExisting] = useState<(Drop & { key: string }) | null>(null);
  const [picked, setKind] = useState<"series" | "edition">("series");
  // One uploaded image has one set of details, so every mint is the same work.
  const kind = artwork.mode === "file" ? "edition" : picked;
  const [currency, setCurrency] = useState<Currency>("THRUSD");
  const [amount, setAmount] = useState("");
  const [open, setOpen] = useState(false);
  const [supply, setSupply] = useState("100");
  const [limit, setLimit] = useState("5");
  const [start, setStart] = useState<"now" | "later" | "keep">("now");
  const [keepArt, setKeepArt] = useState(false);
  const [startAt, setStartAt] = useState(() => localInput(Date.now() + DAY));
  const [runMs, setRunMs] = useState(0);
  const [withList, setWithList] = useState(false);
  const [allowMs, setAllowMs] = useState(DAY);
  const [allowAmount, setAllowAmount] = useState("");
  const [list, setList] = useState("");
  const [error, setError] = useState<string | null>(null);
  const usd = useUsdAccount(address, currency === "THRUSD" ? usdMint : null);

  // A drop nobody has minted from can still change; start from its current terms.
  const key = collection.address;
  useEffect(() => {
    if (!thru || !collection.inDrop) return;
    let live = true;
    Promise.all([readDrop(thru, key), readAllowlist(thru, key)]).then(([d, allow]) => {
      if (!live || !d) return;
      setExisting({ ...d, key });
      setKind(d.uri.includes("{n}") ? "series" : "edition");
      setCurrency(d.currency);
      setAmount(fromRaw(d.price, d.currency, 9).replace(/,/g, ""));
      setOpen(d.supply === 0n);
      setSupply(d.supply ? d.supply.toString() : "100");
      setLimit(String(d.walletLimit));
      setWithList(d.publicSlot > d.startSlot);
      // Editing the price should not move the schedule or swap the artwork by accident.
      setStart("keep");
      setRunMs(KEEP);
      setAllowMs(KEEP);
      setKeepArt(true);
      setAllowAmount(fromRaw(d.allowPrice, d.currency, 9).replace(/,/g, ""));
      setList(allow.join("\n"));
    });
    return () => {
      live = false;
    };
  }, [thru, key, collection.inDrop]);
  const current = existing?.key === key ? existing : null;

  if (!address) return null;
  if (!collection.hasProfile) {
    return (
      <p className={s.muted}>
        Give <b>{collection.label}</b> a name and creator earnings first (Collection details, on the left). Collectors see both before they mint.
      </p>
    );
  }
  if (current && current.minted > 0n) {
    return (
      <div className={s.dropLive}>
        <p className={s.muted}>
          <b>{collection.label}</b> has a drop running: {current.minted.toString()}
          {current.supply ? ` of ${current.supply}` : ""} minted. Its terms are fixed now; you can end it or edit the allowlist on the drop page.
        </p>
        <Link href={`/drop/${collection.address}`} className={s.view}>
          Manage the drop →
        </Link>
      </div>
    );
  }

  // A drop numbers its pieces on from the collection's next free number.
  const room = BigInt(PIECES_PER_COLLECTION) - (current ? current.firstId : BigInt(collection.nextId));
  const parsed = parseAddresses(list);
  const busy = batch.phase === "session" || batch.phase === "running";

  const template = () => {
    if (artwork.mode === "plate") {
      const name = artwork.title.trim() || (kind === "series" ? collection.label : "Untitled");
      return plateTemplate(artwork.seed, name, collection.label, kind === "series");
    }
    const url = artwork.url.trim();
    if (!/^https:\/\//.test(url)) throw new Error("The artwork URL has to start with https://.");
    if (kind === "series" && !url.includes("{n}")) throw new Error("A series needs {n} in the URL, where each piece's number goes (for example …/{n}.json).");
    if (new TextEncoder().encode(url).length > 200) throw new Error("That URL is too long to store on chain.");
    return url;
  };

  const launch = async () => {
    if (!thru || !address || !clock) return;
    setError(null);
    let terms: DropTerms;
    try {
      const price = amount.trim() ? toRaw(amount, currency) : 0n;
      const allowPrice = withList ? (allowAmount.trim() ? toRaw(allowAmount, currency) : 0n) : price;
      if (room < 1n) throw new Error(`${collection.label} already has ${PIECES_PER_COLLECTION} pieces, the most Patina shows per collection on betanet.`);
      // On betanet an open edition still stops where the collection's room ends.
      const cap = open ? room : BigInt(supply.trim() || "0");
      if (!open && (cap < 1n || cap > room)) {
        throw new Error(`Supply has to be between 1 and ${room}: Patina shows up to ${PIECES_PER_COLLECTION} pieces per collection on betanet.`);
      }
      if (open && !runMs) throw new Error("An open edition needs an end date.");
      if (open && runMs === KEEP && current && !current.endSlot) throw new Error("An open edition needs an end date.");
      const perWallet = Number(limit.trim() || "0");
      if (!Number.isInteger(perWallet) || perWallet < 0 || perWallet > 65_535) throw new Error("The per-wallet limit has to be a whole number.");
      if (withList && !parsed.good.length) throw new Error("Add at least one wallet to the allowlist, or turn the allowlist off.");
      if (parsed.bad.length && withList) throw new Error(`Not wallet addresses: ${parsed.bad.slice(0, 2).join(", ")}`);
      if (start === "later" && new Date(startAt).getTime() < Date.now()) throw new Error("Pick a start time in the future, or start now.");

      const height = BigInt((await thru.blocks.getBlockHeight()).finalized);
      const slots = (ms: number) => BigInt(Math.ceil(ms / Math.max(1, clock.msPerSlot)));
      // Kept parts keep their length, so moving the start moves the whole schedule with it.
      const startSlot = start === "keep" && current ? current.startSlot : start === "later" ? height + slots(new Date(startAt).getTime() - Date.now()) : height;
      const window = allowMs === KEEP && current ? current.publicSlot - current.startSlot : slots(allowMs === KEEP ? DAY : allowMs);
      const publicSlot = withList ? startSlot + window : startSlot;
      const run = runMs === KEEP && current ? (current.endSlot ? current.endSlot - current.publicSlot : 0n) : runMs > 0 ? slots(runMs) : 0n;
      const endSlot = run ? publicSlot + run : 0n;
      const uri = keepArt && current ? current.uri : artwork.mode === "file" ? await artwork.upload() : template();
      terms = { currency, price, allowPrice, startSlot, publicSlot, endSlot, supply: cap, walletLimit: perWallet, uri };
    } catch (err) {
      setError((err as Error).message);
      return;
    }

    const payout = currency === "THRU" ? address : usd?.address;
    if (!payout) return;
    const coll = { mint: collection.address, name: collection.label };
    const steps: Step[] = [];
    if (currency === "THRUSD" && usd && usd.balance === null && usdMint) {
      steps.push({ key: "usd", prepare: async () => openUsdAccountCall(thru, address, usdMint, usd.address) });
    }
    steps.push({ key: "drop", prepare: async () => dropCall(thru, coll, terms, payout) });
    if (withList) {
      const saved = current ? await readAllowlist(thru, collection.address) : [];
      if (saved.join() !== parsed.good.join()) {
        const calls = await allowlistCalls(thru, collection.address, parsed.good);
        calls.forEach((call, i) => steps.push({ key: `list-${i}`, prepare: async () => call }));
      }
    }
    const done = await batch.run(steps, current ? `Update the drop for ${collection.label} on Patina` : `Open a drop for ${collection.label} on Patina`);
    if (done.includes("drop")) {
      await fetch("/api/refresh", { method: "POST", body: JSON.stringify({ mint: collection.address, owner: address }) }).catch(() => undefined);
      onLaunched();
    }
  };

  const label = (k: string) =>
    k === "usd" ? "THRUSD account" : k === "drop" ? (current ? "Update drop" : "Open drop") : `Allowlist part ${Number(k.slice(5)) + 1}`;
  const launched = batch.phase === "done" && batch.steps.drop?.stage === "done";

  return (
    <div className={s.drop}>
      {!(current && keepArt) && (
        <div className={s.choice} role="radiogroup" aria-label="What collectors mint">
          <button role="radio" aria-checked={kind === "series"} onClick={() => setKind("series")} disabled={artwork.mode === "file"}>
            <b>Series</b>
            <span>
              {artwork.mode === "plate"
                ? "Every mint is a new plate, numbered"
                : artwork.mode === "file"
                  ? "Needs its own metadata per piece; link it by URL with {n}"
                  : "Every mint gets its own metadata, by number"}
            </span>
          </button>
          <button role="radio" aria-checked={kind === "edition"} onClick={() => setKind("edition")}>
            <b>Edition</b>
            <span>Every mint is this same work</span>
          </button>
        </div>
      )}
      {current && (
        <label className={s.check}>
          <input type="checkbox" checked={keepArt} onChange={(e) => setKeepArt(e.target.checked)} />
          Keep the drop&apos;s current artwork (untick to use the one on the left)
        </label>
      )}
      {artwork.mode === "url" && kind === "series" && (
        <p className={s.muted}>
          Put {"{n}"} in the URL where the piece&apos;s number goes, e.g. https://…/meta/{"{n}"}.json.
        </p>
      )}

      <div className={s.pair}>
        <label className={s.field}>
          <span className={s.k}>Price</span>
          <input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0 for free" inputMode="decimal" />
        </label>
        <label className={s.field}>
          <span className={s.k}>Currency</span>
          <select value={currency} onChange={(e) => setCurrency(e.target.value as Currency)}>
            <option value="THRUSD">THRUSD</option>
            <option value="THRU">THRU</option>
          </select>
        </label>
      </div>

      <div className={s.pair}>
        <label className={s.field}>
          <span className={s.k}>Supply</span>
          <input
            value={open ? "" : supply}
            onChange={(e) => setSupply(e.target.value.replace(/\D/g, ""))}
            disabled={open}
            placeholder={open ? "Open" : "100"}
            inputMode="numeric"
          />
        </label>
        <label className={s.field}>
          <span className={s.k}>Per wallet</span>
          <input value={limit} onChange={(e) => setLimit(e.target.value.replace(/\D/g, ""))} placeholder="0 for no limit" inputMode="numeric" />
        </label>
      </div>
      <label className={s.check}>
        <input type="checkbox" checked={open} onChange={(e) => setOpen(e.target.checked)} />
        Open edition: anyone can mint until the end date, up to {room.toString()} on betanet
      </label>

      <div className={s.pair}>
        <label className={s.field}>
          <span className={s.k}>Starts</span>
          <select value={start} onChange={(e) => setStart(e.target.value as typeof start)}>
            {current && <option value="keep">As it is now</option>}
            <option value="now">Right away</option>
            <option value="later">At a set time</option>
          </select>
        </label>
        <label className={s.field}>
          <span className={s.k}>Runs</span>
          <select value={runMs} onChange={(e) => setRunMs(Number(e.target.value))}>
            {current && <option value={KEEP}>As long as it is now</option>}
            {RUNS.map((r) => (
              <option key={r.ms} value={r.ms} disabled={open && !r.ms}>
                {r.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      {start === "later" && (
        <label className={s.field}>
          <span className={s.k}>Start time (your time zone)</span>
          <input type="datetime-local" value={startAt} onChange={(e) => setStartAt(e.target.value)} />
        </label>
      )}

      <label className={s.check}>
        <input type="checkbox" checked={withList} onChange={(e) => setWithList(e.target.checked)} />
        Start with an allowlist
      </label>
      {withList && (
        <div className={s.listBox}>
          <div className={s.pair}>
            <label className={s.field}>
              <span className={s.k}>Allowlist price</span>
              <input value={allowAmount} onChange={(e) => setAllowAmount(e.target.value)} placeholder="0 for free" inputMode="decimal" />
            </label>
            <label className={s.field}>
              <span className={s.k}>Allowlist only for</span>
              <select value={allowMs} onChange={(e) => setAllowMs(Number(e.target.value))}>
                {current && current.publicSlot > current.startSlot && <option value={KEEP}>As long as it is now</option>}
                {ALLOW_WINDOWS.map((w) => (
                  <option key={w.ms} value={w.ms}>
                    {w.label}
                  </option>
                ))}
              </select>
            </label>
          </div>
          <label className={s.field}>
            <span className={s.k}>
              Wallets ({parsed.good.length}
              {parsed.bad.length ? `, ${parsed.bad.length} unreadable` : ""})
            </span>
            <textarea
              className={s.area}
              rows={5}
              value={list}
              onChange={(e) => setList(e.target.value)}
              placeholder="One address per line"
              spellCheck={false}
            />
          </label>
        </div>
      )}

      <p className={s.muted}>
        Opening the drop hands <b>{collection.label}</b>&apos;s mint key to the drop until it ends, so you can&apos;t mint into it from here meanwhile. The
        terms can change until the first mint and are fixed after.
      </p>

      <button className={s.cast} onClick={launch} disabled={busy || !clock || (currency === "THRUSD" && !usd)}>
        {current ? "Update drop" : "Open drop"}
      </button>
      {error && (
        <p className={s.status} data-stage="error">
          {error}
        </p>
      )}
      {Object.entries(batch.steps).map(([k, st]) => (
        <p key={k} className={s.status}>
          <span>{label(k)}</span>
          <StepLabel state={st} done={k === "drop" ? "Done" : "Saved"} />
        </p>
      ))}
      {batch.note && <p className={s.muted}>{batch.note}</p>}
      {launched && (
        <Link href={`/drop/${collection.address}`} className={s.view}>
          See your drop →
        </Link>
      )}
    </div>
  );
}
