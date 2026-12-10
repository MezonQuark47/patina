"use client";

import { useEffect, useState } from "react";

import { fromRaw } from "@/chain/amount";
import { Status } from "@/components/item/TradePanel";
import { readClaim, withdrawClaimCall } from "@/wallet/trade";
import { useSession, useTx } from "@/wallet/useSession";
import s from "./Vault.module.css";

/**
 * THRU the market could not send to this wallet when it was due (a refund or
 * an auction payout while the account was gone) waits in a claim until the
 * owner takes it.
 */
export function HeldFunds({ refresh }: { refresh: number }) {
  const { address, thru } = useSession();
  const { state, run, busy } = useTx();
  const [tick, setTick] = useState(0);
  const [held, setHeld] = useState<{ key: string; amount: bigint } | null>(null);
  const key = `${address}:${refresh}:${tick}`;

  useEffect(() => {
    if (!thru || !address) return;
    let live = true;
    readClaim(thru, address)
      .then((c) => live && setHeld({ key, amount: c?.amount ?? 0n }))
      .catch(() => undefined);
    return () => {
      live = false;
    };
  }, [thru, address, key]);

  const amount = held?.key === key ? held.amount : 0n;
  if (!address || amount === 0n) return state.stage === "done" ? <Status state={state} /> : null;

  const withdraw = async () => {
    if (await run(withdrawClaimCall(address, amount))) setTick((n) => n + 1);
  };

  return (
    <div className={s.notice}>
      The market is holding {fromRaw(amount, "THRU")} THRU for you: a refund or payout that could not reach your account
      when it was due.{" "}
      <button className={s.small} onClick={withdraw} disabled={busy}>
        Withdraw it →
      </button>
      <Status state={state} pending="Confirming on Thru" />
    </div>
  );
}
