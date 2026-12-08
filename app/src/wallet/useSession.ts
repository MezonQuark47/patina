"use client";

import { useCallback, useEffect, useState } from "react";
import { useThru, useWallet } from "@thru/wallet/react";
import { deriveTokenAccountAddress, parseTokenAccountData } from "@thru/programs/token";

import { PROGRAM } from "@/chain/network";
import { sendThroughWallet, TxError, type WalletCall } from "./submit";

export type TxState =
  | { stage: "idle" }
  | { stage: "sign" }
  | { stage: "submit" }
  | { stage: "done"; signature: string }
  | { stage: "error"; message: string; signature?: string };

export function useSession() {
  const { wallet, connect, disconnect, isConnected, isConnecting, selectedAccount, openAccountMenu } = useWallet();
  const { thru } = useThru();
  const address = isConnected ? (selectedAccount?.address ?? null) : null;

  const signIn = useCallback(
    () => connect({ metadata: { appId: window.location.origin, appName: "Patina" } }),
    [connect],
  );

  return { address, thru, wallet, signIn, disconnect, isConnecting, openAccountMenu };
}

export function useTx() {
  const { wallet, thru, address } = useSession();
  const [state, setState] = useState<TxState>({ stage: "idle" });

  const run = useCallback(
    async (call: WalletCall) => {
      if (!wallet || !thru || !address) {
        setState({ stage: "error", message: "Connect a wallet first." });
        return null;
      }
      try {
        const signature = await sendThroughWallet(wallet, thru, address, call, (stage) => setState({ stage }));
        setState({ stage: "done", signature });
        return signature;
      } catch (err) {
        const message =
          err instanceof TxError
            ? err.message
            : /reject|denied|cancel/i.test(String(err))
              ? "You declined in the wallet."
              : String((err as Error)?.message ?? err);
        setState({ stage: "error", message, signature: err instanceof TxError ? err.signature : undefined });
        return null;
      }
    },
    [wallet, thru, address],
  );

  const reset = useCallback(() => setState({ stage: "idle" }), []);
  return { state, run, reset, busy: state.stage === "sign" || state.stage === "submit" };
}

export type Balances = { thru: bigint; usd: bigint | null; usdAccount: string | null; owner: string | null };

export function useBalances(usdMint: string | null, refreshKey = 0) {
  const { thru, address } = useSession();
  const [loaded, setLoaded] = useState<{ key: string; value: Balances } | null>(null);
  const key = `${address}:${usdMint}`;

  useEffect(() => {
    if (!thru || !address) return;
    let cancelled = false;
    (async () => {
      const acc = await thru.accounts.get(address).catch(() => null);
      let usd: bigint | null = null;
      let usdAccount: string | null = null;
      if (usdMint) {
        usdAccount = deriveTokenAccountAddress(thru, address, usdMint, PROGRAM.token).address;
        const tokenAcc = await thru.accounts.get(usdAccount).catch(() => null);
        usd = tokenAcc ? parseTokenAccountData(tokenAcc).amount : null;
      }
      if (!cancelled) {
        setLoaded({
          key: `${address}:${usdMint}`,
          value: { thru: acc?.meta?.balance ?? 0n, usd, usdAccount, owner: acc?.meta?.owner?.toThruFmt() ?? null },
        });
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [thru, address, usdMint, refreshKey]);

  return address && loaded?.key === key ? loaded.value : null;
}
