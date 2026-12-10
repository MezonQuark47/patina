"use client";

import { useState } from "react";

import { collectionProfileAddress, dropAddress, marketConfigAddress } from "@/chain/addresses";
import { setCollectionIx } from "@/chain/instructions";
import { PROGRAM } from "@/chain/network";
import type { HeldCollection } from "@/chain/server";
import { creationProof } from "@/wallet/trade";
import { openUsdAccountCall, useUsdAccount } from "@/wallet/usd";
import { useSession, useTx } from "@/wallet/useSession";
import s from "./Studio.module.css";

export function CollectionSettings({
  collection,
  label,
  usdMint,
  onSaved,
}: {
  collection: HeldCollection;
  label: string;
  usdMint: string | null;
  onSaved: () => void;
}) {
  const { address, thru } = useSession();
  const { state, run, busy } = useTx();
  const [tick, setTick] = useState(0);
  const usd = useUsdAccount(address, usdMint, tick);
  const [bps, setBps] = useState(collection.royaltyBps);
  const [name, setName] = useState(label);

  if (!address || !usdMint) return null;
  const needsUsd = bps > 0 && usd !== null && usd.balance === null;
  const tooLong = new TextEncoder().encode(name.trim()).length > 48;

  const save = async () => {
    if (!thru || !usd) return;
    const profile = collectionProfileAddress(collection.address);
    const exists = await thru.accounts.get(profile).then(
      () => true,
      () => false,
    );
    const config = marketConfigAddress();
    const sig = await run({
      program: PROGRAM.market,
      readWrite: [profile],
      // While a drop holds the mint authority, the program accepts the creator it records.
      readOnly: [config, collection.address, usd.address, dropAddress(collection.address)],
      stateUnits: exists ? 0 : 1,
      label: `Set ${bps / 100}% creator earnings on ${name.trim() || "collection"}`,
      build: async (at) =>
        setCollectionIx(at, {
          config,
          collection: profile,
          mint: collection.address,
          creatorUsd: usd.address,
          royaltyBps: bps,
          creator: address,
          name: name.trim(),
          proof: exists ? undefined : await creationProof(thru, profile),
        }),
    });
    if (sig) onSaved();
  };

  const openUsd = async () => {
    if (!thru || !usd) return;
    if (await run(await openUsdAccountCall(thru, address, usdMint, usd.address))) setTick((n) => n + 1);
  };

  return (
    <div className={s.settings}>
      <p className={s.k}>Collection details</p>
      <label className={s.field}>
        <span className={s.k}>Collection name</span>
        <input value={name} maxLength={48} onChange={(e) => setName(e.target.value)} />
      </label>
      <label className={s.field}>
        <span className={s.k}>
          Creator earnings <b className={s.bps}>{(bps / 100).toFixed(1)}%</b>
        </span>
        <input type="range" min={0} max={1000} step={50} value={bps} onChange={(e) => setBps(Number(e.target.value))} className={s.range} />
      </label>
      <p className={s.muted}>
        Paid to you on every secondary sale, in the sale&apos;s currency. Creator earnings are enforced on chain.
      </p>
      {tooLong && (
        <p className={s.status} data-stage="error">
          That name is longer than 48 bytes.
        </p>
      )}
      {needsUsd ? (
        <button className={s.save} onClick={openUsd} disabled={busy}>
          Set up a THRUSD account for earnings
        </button>
      ) : (
        <button className={s.save} onClick={save} disabled={busy || tooLong || !usd}>
          {collection.hasProfile ? "Update collection" : "Save collection"}
        </button>
      )}
      {state.stage !== "idle" && (
        <p className={s.status} data-stage={state.stage}>
          {state.stage === "sign"
            ? "Confirm in your wallet"
            : state.stage === "submit"
              ? "Confirming on Thru"
              : state.stage === "done"
                ? "Saved"
                : state.message}
        </p>
      )}
    </div>
  );
}
