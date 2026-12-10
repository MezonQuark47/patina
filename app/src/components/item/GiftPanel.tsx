"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { nftTransferIx } from "@/chain/instructions";
import { explorer, PROGRAM } from "@/chain/network";
import { short } from "@/lib/format";
import { quoted } from "@/wallet/trade";
import { useSession, useTx } from "@/wallet/useSession";
import s from "./GiftPanel.module.css";

const ADDRESS = /^ta[A-Za-z0-9_-]{44}$/;

export function GiftPanel({ piece }: { piece: { address: string; mint: string; owner: string; transferable: boolean; name: string } }) {
  const router = useRouter();
  const { address } = useSession();
  const { state, run, busy, reset } = useTx();
  const [open, setOpen] = useState(false);
  const [to, setTo] = useState("");
  const [armed, setArmed] = useState(false);

  if (!address || address !== piece.owner || !piece.transferable) return null;

  const target = to.trim();
  const problem = !target
    ? null
    : !ADDRESS.test(target)
      ? "That is not a Thru address."
      : target === address
        ? "That is your own wallet."
        : null;

  const send = async () => {
    const sig = await run({
      program: PROGRAM.nft,
      readWrite: [piece.address, target, piece.mint],
      label: `Send ${quoted(piece.name)} to ${short(target)}`,
      build: (at) => nftTransferIx(at, { nft: piece.address, to: target, mint: piece.mint }),
    });
    setArmed(false);
    if (!sig) return;
    await fetch("/api/refresh", { method: "POST", body: JSON.stringify({ nft: piece.address, owner: address }) });
    router.refresh();
  };

  if (!open) {
    return (
      <button className={s.toggle} onClick={() => setOpen(true)}>
        Transfer this item
      </button>
    );
  }

  return (
    <div className={s.panel}>
      <label className={s.field}>
        <span>Recipient address</span>
        <input
          value={to}
          onChange={(e) => {
            setTo(e.target.value);
            setArmed(false);
            if (state.stage !== "idle") reset();
          }}
          placeholder="ta…"
          spellCheck={false}
          autoComplete="off"
        />
      </label>
      {problem && <p className={s.warn}>{problem}</p>}
      {armed && !problem ? (
        <div className={s.confirm}>
          <p>
            {piece.name} will be sent to {short(target, 6, 6)}. Transfers can&apos;t be reversed.
          </p>
          <button className={s.go} onClick={send} disabled={busy}>
            Confirm transfer
          </button>
          <button className={s.cancel} onClick={() => setArmed(false)} disabled={busy}>
            Cancel
          </button>
        </div>
      ) : (
        <button className={s.go} onClick={() => setArmed(true)} disabled={!target || Boolean(problem)}>
          Review transfer
        </button>
      )}
      {state.stage !== "idle" && (
        <p className={s.status} data-stage={state.stage}>
          {state.stage === "sign"
            ? "Confirm in your wallet"
            : state.stage === "submit"
              ? "Confirming on Thru"
              : state.stage === "done"
                ? "Transferred"
                : state.message}
          {state.stage === "done" && state.signature && (
            <a href={explorer.tx(state.signature)} target="_blank" rel="noreferrer">
              View transaction ↗
            </a>
          )}
        </p>
      )}
    </div>
  );
}
