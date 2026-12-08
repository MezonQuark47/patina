"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import { decodeNftMint } from "@/chain/accounts";
import { nftAddress, nftMintAddress } from "@/chain/addresses";
import { nftInitializeMintIx, nftMintToIx } from "@/chain/instructions";
import { plateUri } from "@/chain/metadata";
import { explorer, PROGRAM } from "@/chain/network";
import { LivePlate } from "@/components/plate/LivePlate";
import { short } from "@/lib/format";
import { useHoldings } from "@/wallet/useHoldings";
import { useSession, useTx, type TxState } from "@/wallet/useSession";
import { CollectionSettings } from "./CollectionSettings";
import s from "./Studio.module.css";

const NAMES_KEY = "patina.collection-names";

const randomHex = (bytes: number) =>
  Array.from(crypto.getRandomValues(new Uint8Array(bytes)), (b) => b.toString(16).padStart(2, "0")).join("");

function readNames(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(NAMES_KEY) ?? "{}");
  } catch {
    return {};
  }
}

function rememberName(mint: string, name: string) {
  try {
    localStorage.setItem(NAMES_KEY, JSON.stringify({ ...readNames(), [mint]: name }));
  } catch {}
}

function StatusLine({ state, idle }: { state: TxState; idle?: string }) {
  const text =
    state.stage === "idle"
      ? idle
      : state.stage === "sign"
        ? "Confirm in your wallet"
        : state.stage === "submit"
          ? "Writing to betanet"
          : state.stage === "done"
            ? "Done."
            : state.message;
  if (!text) return null;
  return (
    <p className={s.status} data-stage={state.stage}>
      {text}
      {state.stage === "done" && state.signature && (
        <a href={explorer.tx(state.signature)} target="_blank" rel="noreferrer">
          transaction →
        </a>
      )}
    </p>
  );
}

export function Studio({ usdMint }: { usdMint: string | null }) {
  const { address, thru, signIn } = useSession();
  const { data, reload } = useHoldings(address);
  const collectionTx = useTx();
  const castTx = useTx();

  const [names, setNames] = useState<Record<string, string>>(() => (typeof window === "undefined" ? {} : readNames()));
  const [selected, setSelected] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [mode, setMode] = useState<"plate" | "url">("plate");
  const [seed, setSeed] = useState(() => randomHex(12));
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [cast, setCast] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const collections = useMemo(
    () => (data?.collections ?? []).map((c) => ({ ...c, label: c.name ?? names[c.address] ?? `Collection ${short(c.address)}` })),
    [data, names],
  );

  const current = collections.find((c) => c.address === selected) ?? collections[0] ?? null;

  const openCollection = async () => {
    if (!thru || !address || !newName.trim()) return;
    const seedBytes = crypto.getRandomValues(new Uint8Array(32));
    const mint = nftMintAddress(seedBytes);
    const proof = (await thru.proofs.generate({ address: mint, proofType: 1 })).proof;
    const sig = await collectionTx.run({
      program: PROGRAM.nft,
      readWrite: [mint],
      stateUnits: 1,
      label: `Open collection “${newName.trim()}”`,
      build: (at) => nftInitializeMintIx(at, { mint, authority: address, seed: seedBytes, proof }),
    });
    if (!sig) return;
    rememberName(mint, newName.trim());
    setNames(readNames());
    setSelected(mint);
    setNewName("");
    await reload();
  };

  const castPiece = async () => {
    if (!thru || !address || !current) return;
    const collectionName = current.label;
    let uri: string;
    try {
      uri = mode === "plate" ? plateUri(seed, title.trim() || "Untitled", collectionName) : url.trim();
      if (new TextEncoder().encode(uri).length > 256) throw new Error("That URL is longer than the 256 bytes a piece can hold.");
    } catch (err) {
      setFormError((err as Error).message);
      return;
    }
    setFormError(null);

    const mintAcc = await thru.accounts.get(current.address);
    const state = decodeNftMint(mintAcc.data?.data ?? new Uint8Array());
    if (!state) return;
    const nft = nftAddress(current.address, state.nextId);
    const proof = (await thru.proofs.generate({ address: nft, proofType: 1 })).proof;

    const sig = await castTx.run({
      program: PROGRAM.nft,
      readWrite: [current.address, nft, address],
      stateUnits: 1,
      label: `Cast “${title.trim() || "Untitled"}” into ${collectionName}`,
      build: (at) => nftMintToIx(at, { mint: current.address, nft, owner: address, uri, flags: 3n, proof }),
    });
    if (!sig) return;
    setCast(nft);
    setSeed(randomHex(12));
    setTitle("");
    await reload();
  };

  if (!address) {
    return (
      <section className={s.gate}>
        <p>The studio needs a wallet: collections and pieces are created from it, and belong to it.</p>
        <button onClick={() => signIn().catch(() => undefined)}>Connect wallet</button>
      </section>
    );
  }

  return (
    <section className={s.studio}>
      <aside className={s.side}>
        <h2 className={s.h2}>Collections</h2>
        {collections.length ? (
          <ul className={s.list}>
            {collections.map((c) => (
              <li key={c.address}>
                <button data-on={c.address === current?.address} onClick={() => setSelected(c.address)}>
                  <span>{c.label}</span>
                  <small>{c.supply} cast</small>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className={s.muted}>None yet. Open one to start casting.</p>
        )}

        <div className={s.newColl}>
          <label htmlFor="coll" className={s.k}>
            Open a new collection
          </label>
          <input
            id="coll"
            value={newName}
            maxLength={48}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="e.g. Harbour Bells"
          />
          <button onClick={openCollection} disabled={collectionTx.busy || !newName.trim()}>
            Open collection
          </button>
          <StatusLine state={collectionTx.state} />
        </div>

        {current && (
          <CollectionSettings key={current.address} collection={current} label={current.label} usdMint={usdMint} onSaved={reload} />
        )}
      </aside>

      <div className={s.bench}>
        <div className={s.preview}>
          {mode === "plate" ? (
            <LivePlate seed={seed} className={s.canvas} />
          ) : url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt="" className={s.canvas} />
          ) : (
            <div className={`${s.canvas} ${s.blank}`}>Paste an image URL</div>
          )}
          <span className={s.hint}>{mode === "plate" ? "Rub the plate with your cursor" : "Preview"}</span>
        </div>

        <div className={s.controls}>
          <div className={s.tabs} role="tablist">
            <button role="tab" aria-selected={mode === "plate"} onClick={() => setMode("plate")}>
              Generative plate
            </button>
            <button role="tab" aria-selected={mode === "url"} onClick={() => setMode("url")}>
              Your own image
            </button>
          </div>

          <label className={s.field}>
            <span className={s.k}>Title</span>
            <input value={title} maxLength={40} onChange={(e) => setTitle(e.target.value)} placeholder="Untitled" />
          </label>

          {mode === "plate" ? (
            <div className={s.field}>
              <span className={s.k}>Seed</span>
              <div className={s.seedRow}>
                <code>{seed}</code>
                <button onClick={() => setSeed(randomHex(12))}>Reroll</button>
              </div>
            </div>
          ) : (
            <label className={s.field}>
              <span className={s.k}>Image or metadata URL</span>
              <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…/piece.png" />
            </label>
          )}

          <p className={s.muted}>
            Casting into <b>{current?.label ?? "—"}</b>. The piece is minted to your wallet with owner transfers on, so
            you can list it right away.
          </p>

          <button className={s.cast} onClick={castPiece} disabled={castTx.busy || !current || (mode === "url" && !url.trim())}>
            Cast it
          </button>
          {formError && <p className={s.status} data-stage="error">{formError}</p>}
          <StatusLine state={castTx.state} />
          {cast && castTx.state.stage === "done" && (
            <Link href={`/item/${cast}`} className={s.view}>
              See the piece and list it →
            </Link>
          )}
        </div>
      </div>
    </section>
  );
}
