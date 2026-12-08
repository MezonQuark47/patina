"use client";

import type { ReactNode } from "react";
import { ThruNetwork } from "@thru/wallet";
import { ThruProvider } from "@thru/wallet/react";

import { RPC_URL, WALLET_IFRAME_URL } from "@/chain/network";

const config = {
  iframeUrl: WALLET_IFRAME_URL,
  rpcUrl: RPC_URL,
  network: ThruNetwork.Betanet,
  theme: "dark" as const,
  developerMode: true,
  metadata: { appName: "Patina" },
};

export function Providers({ children }: { children: ReactNode }) {
  return <ThruProvider config={config}>{children}</ThruProvider>;
}
