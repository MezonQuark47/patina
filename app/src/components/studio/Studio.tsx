"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

import { decodeNftMint } from "@/chain/accounts";
import { nftAddress, nftMintAddress } from "@/chain/addresses";
import { nftInitializeMintIx, nftMintToIx } from "@/chain/instructions";
import { plateUri } from "@/chain/metadata";
import { explorer, PIECES_PER_COLLECTION, PROGRAM } from "@/chain/network";
import { LivePlate } from "@/components/plate/LivePlate";
import { StepLabel } from "@/components/shell/StepLabel";
import { short } from "@/lib/format";
import { MAX_DESCRIPTION, MAX_UPLOAD_BYTES, UPLOAD_TYPES } from "@/lib/upload-rules";
import { useBatch } from "@/wallet/batch";
import { useHoldings } from "@/wallet/useHoldings";
import { creationProof } from "@/wallet/trade";
import { uploadArtwork, uploadProblem, type UploadStage } from "@/wallet/upload";
import { useSession, useTx, type TxState } from "@/wallet/useSession";
import { CollectionDetails } from "./CollectionDetails";
import { CollectionSettings } from "./CollectionSettings";
import { LaunchDrop } from "./LaunchDrop";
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
          ? "Confirming on Thru"
          : state.stage === "done"
            ? "Confirmed"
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

/** A run of copies is one signing session; past this, open a drop instead. */
const MAX_COPIES = 20;

export function Studio({ usdMint, clock, uploads }: { usdMint: string | null; clock: { msPerSlot: number } | null; uploads: boolean }) {
  const { address, thru, signIn } = useSession();
  const [names, setNames] = useState<Record<string, string>>(() => (typeof window === "undefined" ? {} : readNames()));
  const { data, reload } = useHoldings(address, Object.keys(names));
  const collectionTx = useTx();
  const castTx = useTx();
  const copiesRun = useBatch();

  const [selected, setSelected] = useState<string | null>(null);
  const [newName, setNewName] = useState("");
  const [mode, setMode] = useState<"plate" | "url" | "file">("plate");
  const [seed, setSeed] = useState(() => randomHex(12));
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [cast, setCast] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [purpose, setPurpose] = useState<"mint" | "drop">("mint");
  const [copies, setCopies] = useState("1");
  const [file, setFile] = useState<File | null>(null);
  const [description, setDescription] = useState("");
  const [dragging, setDragging] = useState(false);
  const [uploadStage, setUploadStage] = useState<UploadStage | null>(null);
  const [uploaded, setUploaded] = useState<{ key: string; uri: string } | null>(null);
  const preview = useMemo(() => (file ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => void (preview && URL.revokeObjectURL(preview)), [preview]);

  const startOver = () => {
    setSeed(randomHex(12));
    setTitle("");
    setFile(null);
    setDescription("");
    setUploaded(null);
  };

  // /studio#drop opens straight on the drop form.
  useEffect(() => {
    const pick = () => window.location.hash === "#drop" && setPurpose("drop");
    pick();
    window.addEventListener("hashchange", pick);
    return () => window.removeEventListener("hashchange", pick);
  }, []);

  const collections = useMemo(
    () => (data?.collections ?? []).map((c) => ({ ...c, label: c.name ?? names[c.address] ?? `Collection ${short(c.address)}` })),
    [data, names],
  );

  const current = collections.find((c) => c.address === selected) ?? collections[0] ?? null;
  const room = current ? Math.max(0, PIECES_PER_COLLECTION - Number(current.nextId)) : 0;

  const openCollection = async () => {
    if (!thru || !address || !newName.trim()) return;
    const seedBytes = crypto.getRandomValues(new Uint8Array(32));
    const mint = nftMintAddress(seedBytes);
    const sig = await collectionTx.run({
      program: PROGRAM.nft,
      readWrite: [mint],
      stateUnits: 1,
      label: `Create collection “${newName.trim()}”`,
      build: async (at) => nftInitializeMintIx(at, { mint, authority: address, seed: seedBytes, proof: await creationProof(thru, mint) }),
    });
    if (!sig) return;
    rememberName(mint, newName.trim());
    setNames(readNames());
    setSelected(mint);
    setNewName("");
    await reload();
  };

  const pickFile = (picked: File | undefined) => {
    if (!picked) return;
    const problem = uploadProblem(picked);
    setFormError(problem);
    if (!problem) setFile(picked);
  };

  // A file goes up once: retrying a mint that failed after the upload, or
  // launching a drop with the same work, reuses the address it got.
  const fileKey = file ? [file.name, file.size, file.lastModified, title.trim(), description.trim(), current?.label].join("|") : "";
  const uploadedUri = async () => {
    if (!file) throw new Error("Pick an image to upload.");
    if (uploaded?.key === fileKey) return uploaded.uri;
    try {
      const uri = await uploadArtwork(
        file,
        { name: title.trim() || "Untitled", description: description.trim(), collection: current?.label ?? "" },
        setUploadStage,
      );
      setUploaded({ key: fileKey, uri });
      return uri;
    } finally {
      setUploadStage(null);
    }
  };

  const castPiece = async () => {
    if (!thru || !address || !current) return;
    const collectionName = current.label;
    const count = Math.min(MAX_COPIES, Math.max(1, Number(copies) || 1));
    if (count > room) {
      setFormError(
        room
          ? `${collectionName} has room for ${room} more ${room === 1 ? "piece" : "pieces"}: Patina shows up to ${PIECES_PER_COLLECTION} per collection on betanet.`
          : `${collectionName} is full: Patina shows up to ${PIECES_PER_COLLECTION} pieces per collection on betanet. Create another collection to keep minting.`,
      );
      return;
    }

    setFormError(null);
    let uri: string;
    try {
      uri = mode === "plate" ? plateUri(seed, title.trim() || "Untitled", collectionName) : mode === "file" ? await uploadedUri() : url.trim();
      if (new TextEncoder().encode(uri).length > 256) throw new Error("That URL is longer than the 256 bytes an item can store.");
    } catch (err) {
      setFormError((err as Error).message);
      return;
    }

    if (count > 1) {
      const made: string[] = [];
      const done = await copiesRun.run(
        Array.from({ length: count }, (_, i) => ({
          key: `copy-${i}`,
          prepare: async () => {
            // Each copy takes the next number, so read it right before signing.
            const state = decodeNftMint((await thru.accounts.get(current.address)).data?.data ?? new Uint8Array());
            if (!state) return "Could not read the collection.";
            const nft = nftAddress(current.address, state.nextId);
            made.push(nft);
            return {
              program: PROGRAM.nft,
              readWrite: [current.address, nft, address],
              stateUnits: 1,
              label: `Mint copy ${i + 1} of ${count} of “${title.trim() || "Untitled"}”`,
              build: async (at) => nftMintToIx(at, { mint: current.address, nft, owner: address, uri, flags: 3n, proof: await creationProof(thru, nft) }),
            };
          },
        })),
        `Mint ${count} copies of “${title.trim() || "Untitled"}” on Patina`,
      );
      if (done.length) {
        setCast(made[0] ?? null);
        startOver();
        await reload();
      }
      return;
    }

    const mintAcc = await thru.accounts.get(current.address);
    const state = decodeNftMint(mintAcc.data?.data ?? new Uint8Array());
    if (!state) return;
    const nft = nftAddress(current.address, state.nextId);

    const sig = await castTx.run({
      program: PROGRAM.nft,
      readWrite: [current.address, nft, address],
      stateUnits: 1,
      label: `Mint “${title.trim() || "Untitled"}” in ${collectionName}`,
      build: async (at) =>
        nftMintToIx(at, { mint: current.address, nft, owner: address, uri, flags: 3n, proof: await creationProof(thru, nft) }),
    });
    if (!sig) return;
    setCast(nft);
    startOver();
    await reload();
  };

  if (!address) {
    return (
      <section className={s.gate}>
        <p>Connect your wallet to create collections and mint NFTs. Everything you create belongs to your wallet.</p>
        <button onClick={() => signIn().catch(() => undefined)}>Connect wallet</button>
      </section>
    );
  }

  return (
    <section className={s.studio}>
      <aside className={s.side}>
        <h2 className={s.h2}>Your collections</h2>
        {collections.length ? (
          <ul className={s.list}>
            {collections.map((c) => (
              <li key={c.address}>
                <button data-on={c.address === current?.address} onClick={() => setSelected(c.address)}>
                  <span>{c.label}</span>
                  <small>{c.supply} minted</small>
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <p className={s.muted}>No collections yet. Create one to start minting.</p>
        )}

        <div className={s.newColl}>
          <label htmlFor="coll" className={s.k}>
            New collection name
          </label>
          <input id="coll" value={newName} maxLength={48} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Harbour Bells" />
          <button onClick={openCollection} disabled={collectionTx.busy || !newName.trim()}>
            Create collection
          </button>
          <StatusLine state={collectionTx.state} />
        </div>

        {current && (
          <CollectionSettings key={current.address} collection={current} label={current.label} usdMint={usdMint} onSaved={reload} />
        )}
        {current && (
          <CollectionDetails key={`details-${current.address}`} collection={current} name={current.label} />
        )}
      </aside>

      <div className={s.bench}>
        <div className={s.preview}>
          {mode === "plate" ? (
            <LivePlate seed={seed} className={s.canvas} />
          ) : mode === "file" ? (
            <label
              className={`${s.canvas} ${s.blank} ${s.pick}`}
              data-over={dragging || undefined}
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                pickFile(e.dataTransfer.files[0]);
              }}
            >
              {preview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="" />
              ) : (
                <span className={s.pickText}>
                  Drop an image here, or click to choose one
                  <small>PNG, JPEG, GIF, WebP or AVIF, up to {MAX_UPLOAD_BYTES / 1024 / 1024} MB</small>
                </span>
              )}
              <input
                type="file"
                accept={UPLOAD_TYPES.join(",")}
                onChange={(e) => {
                  pickFile(e.target.files?.[0]);
                  e.target.value = "";
                }}
              />
            </label>
          ) : url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={url} alt="" className={s.canvas} />
          ) : (
            <div className={`${s.canvas} ${s.blank}`}>Paste an image URL</div>
          )}
          <span className={s.hint}>
            {mode === "plate" ? "Live preview · move your cursor over it" : mode === "file" && file ? `${file.name} · click or drop to replace` : "Preview"}
          </span>
        </div>

        <div className={s.controls} id="drop">
          <div className={s.purpose} role="tablist" aria-label="What to do with it">
            <button role="tab" aria-selected={purpose === "mint"} onClick={() => setPurpose("mint")}>
              Mint to my wallet
            </button>
            <button role="tab" aria-selected={purpose === "drop"} onClick={() => setPurpose("drop")}>
              Sell it as a drop
            </button>
          </div>

          <div className={s.tabs} role="tablist">
            <button role="tab" aria-selected={mode === "plate"} onClick={() => setMode("plate")}>
              Generative artwork
            </button>
            {uploads && (
              <button role="tab" aria-selected={mode === "file"} onClick={() => setMode("file")}>
                Upload a file
              </button>
            )}
            <button role="tab" aria-selected={mode === "url"} onClick={() => setMode("url")}>
              From a URL
            </button>
          </div>

          <label className={s.field}>
            <span className={s.k}>Name</span>
            <input value={title} maxLength={40} onChange={(e) => setTitle(e.target.value)} placeholder="Untitled" />
          </label>

          {mode === "plate" ? (
            <div className={s.field}>
              <span className={s.k}>Seed</span>
              <div className={s.seedRow}>
                <code>{seed}</code>
                <button onClick={() => setSeed(randomHex(12))}>Randomize</button>
              </div>
            </div>
          ) : mode === "file" ? (
            <label className={s.field}>
              <span className={s.k}>Description</span>
              <textarea
                className={s.area}
                value={description}
                maxLength={MAX_DESCRIPTION}
                rows={3}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Optional. Shown on the item page and anywhere else that reads NFT metadata."
              />
            </label>
          ) : (
            <label className={s.field}>
              <span className={s.k}>Image or metadata URL</span>
              <input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://…/piece.png" />
            </label>
          )}

          {uploadStage && (
            <p className={s.status} data-stage="submit">
              {uploadStage === "image" ? "Uploading the image to IPFS" : "Saving its details to IPFS"}
            </p>
          )}

          {purpose === "drop" ? (
            current ? (
              <LaunchDrop
                key={current.address}
                collection={current}
                artwork={{ mode, seed, title, url, upload: uploadedUri }}
                usdMint={usdMint}
                clock={clock}
                onLaunched={reload}
              />
            ) : (
              <p className={s.muted}>Create a collection first; a drop sells pieces of it.</p>
            )
          ) : current?.inDrop ? (
            <div className={s.dropLive}>
              <p className={s.muted}>
                <b>{current.label}</b> is in a drop, which holds its mint key until it ends. New pieces come from the drop.
              </p>
              <Link href={`/drop/${current.address}`} className={s.view}>
                Go to the drop →
              </Link>
            </div>
          ) : (
            <>
              <label className={s.field}>
                <span className={s.k}>Copies</span>
                <input
                  value={copies}
                  onChange={(e) => setCopies(e.target.value.replace(/\D/g, "").slice(0, 2))}
                  inputMode="numeric"
                  aria-describedby="copies-note"
                />
              </label>
              <p className={s.muted} id="copies-note">
                {Number(copies) > 1
                  ? `${Math.min(MAX_COPIES, Number(copies))} copies of the same work, numbered as an edition. One approval covers them all.`
                  : <>Minting into <b>{current?.label ?? "—"}</b>. The NFT goes straight to your wallet and you can list it right away.</>}
              </p>

              <button
                className={s.cast}
                onClick={castPiece}
                disabled={castTx.busy || copiesRun.busy || Boolean(uploadStage) || !current || (mode === "url" && !url.trim()) || (mode === "file" && !file)}
              >
                {Number(copies) > 1 ? `Mint ${Math.min(MAX_COPIES, Number(copies))} copies` : "Mint NFT"}
              </button>
              {formError && (
                <p className={s.status} data-stage="error">
                  {formError}
                </p>
              )}
              <StatusLine state={castTx.state} />
              {Object.entries(copiesRun.steps).map(([k, st]) => (
                <p key={k} className={s.status}>
                  <span>Copy {Number(k.slice(5)) + 1}</span>
                  <StepLabel state={st} done="Minted" />
                </p>
              ))}
              {cast && (castTx.state.stage === "done" || copiesRun.phase === "done") && (
                <Link href={`/item/${cast}`} className={s.view}>
                  View your NFT and list it
                </Link>
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
