"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

import { useSession } from "@/wallet/useSession";
import s from "./ToProfile.module.css";

/**
 * Balances, listings and offers live on your profile now, as they do on other
 * marketplaces. Old links to the account page land there, on the same tab.
 */
export function ToProfile() {
  const { address, signIn, isConnecting } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (address) router.replace(`/u/${address}${window.location.hash}`);
  }, [address, router]);

  if (address || isConnecting) return <p className={s.wait}>Opening your profile…</p>;
  return (
    <section className={s.gate}>
      <p>Connect your wallet to see your profile: your NFTs, listings, offers and balances.</p>
      <button onClick={() => signIn().catch(() => undefined)}>Connect wallet</button>
    </section>
  );
}
