"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import type { CollectionInfo } from "@/chain/accounts";
import { CONTACT, mailto } from "@/lib/contact";
import { short } from "@/lib/format";
import { useHoldings } from "@/wallet/useHoldings";
import { useSession } from "@/wallet/useSession";
import { readInfo } from "@/wallet/trade";
import a from "@/components/shell/actions.module.css";
import { Select } from "@/components/shell/Select";
import s from "./Apply.module.css";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * The request names a collection the connected wallet created, and the links
 * we check come from the chain, where only that wallet could have written them.
 */
export function Apply() {
  const { address, signIn, isConnecting, thru } = useSession();
  const { data, loading } = useHoldings(address);
  const [picked, setPicked] = useState("");
  const [infos, setInfos] = useState<Record<string, CollectionInfo | null>>({});
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);

  const collections = data?.collections ?? [];
  const chosen = collections.find((c) => c.address === picked) ?? collections[0] ?? null;
  const chosenAddress = chosen?.address ?? null;

  useEffect(() => {
    if (!thru || !chosenAddress) return;
    let live = true;
    readInfo(thru, chosenAddress).then((info) => {
      if (live) setInfos((m) => ({ ...m, [chosenAddress]: info }));
    });
    return () => {
      live = false;
    };
  }, [thru, chosenAddress]);

  if (!address) {
    return (
      <div className={s.card}>
        <p className={s.lead}>Connect the wallet that created your collection.</p>
        <p className={a.note}>Only the creator&apos;s wallet can apply, so nobody can ask for a badge on a collection that isn&apos;t theirs.</p>
        <button className={a.primary} onClick={() => signIn().catch(() => undefined)} disabled={isConnecting}>
          {isConnecting ? "Connecting…" : "Connect wallet"}
        </button>
      </div>
    );
  }

  if (loading && !data) return <div className={s.card}>Looking up your collections…</div>;

  if (!chosen) {
    return (
      <div className={s.card}>
        <p className={s.lead}>This wallet hasn&apos;t created a collection.</p>
        <p className={a.note}>
          Connected as {short(address)}. Switch to the wallet that holds your collection&apos;s mint authority, or create a collection first.
        </p>
        <Link className={a.secondary} href="/studio">
          Create a collection
        </Link>
      </div>
    );
  }

  const info = chosenAddress ? infos[chosenAddress] : undefined;
  const hasLinks = Boolean(info?.website || info?.x);
  const emailOk = EMAIL.test(email.trim());
  const missing = [
    !chosen.name && "a collection name",
    !chosen.hasProfile && "creator earnings",
    chosen.supply === "0" && "a first minted item",
    info !== undefined && !hasLinks && "a website or X account",
  ].filter(Boolean) as string[];
  const ready = emailOk && !missing.length && !info?.verified;

  const body = [
    `Collection: ${chosen.name ?? "(no name yet)"}`,
    `Contract: ${chosen.address}`,
    `Creator wallet: ${address}`,
    `Items minted: ${chosen.supply}`,
    `Website (on chain): ${info?.website ?? "-"}`,
    `X (on chain): ${info?.x ? `@${info.x}` : "-"}`,
    `Contact email: ${email.trim()}`,
    "",
    note.trim() || "(no note)",
  ].join("\n");

  return (
    <form
      className={s.card}
      onSubmit={(e) => {
        e.preventDefault();
        if (!ready) return;
        window.location.href = mailto(`Verification request: ${chosen.name ?? chosen.address}`, body);
        setSent(true);
      }}
    >
      <div className={a.field}>
        <span>Collection</span>
        <Select
          label="Collection"
          value={chosen.address}
          onChange={setPicked}
          options={collections.map((c) => ({ value: c.address, label: c.name ?? "Untitled collection", hint: short(c.address, 4, 4) }))}
        />
      </div>

      {info?.verified ? (
        <p className={s.done}>This collection is already verified.</p>
      ) : (
        <>
          <div className={s.links}>
            <span className={s.k}>Links saved on chain</span>
            {info === undefined ? (
              <span>Reading…</span>
            ) : hasLinks ? (
              <span>
                {[info?.website, info?.x && `@${info.x}`].filter(Boolean).join(" · ")}
                <small> signed by your creator wallet</small>
              </span>
            ) : (
              <span>None yet</span>
            )}
          </div>
          {missing.length > 0 && (
            <p className={s.todo}>
              Before we can verify it, add {missing.join(", ")} in{" "}
              <Link href="/studio" className={s.inline}>
                Create
              </Link>
              .
            </p>
          )}
          <label className={a.field}>
            <span>Email for our reply</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@studio.com" aria-invalid={Boolean(email) && !emailOk} />
          </label>
          <label className={a.field}>
            <span>Anything we should know (optional)</span>
            <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value.slice(0, 1500))} placeholder="Who you are, where the art comes from, links to past work" />
          </label>
          <p className={a.small}>
            Put the contract address <code>{short(chosen.address, 6, 6)}</code> on your website or in your X bio before you send, so we can match them.
          </p>
          <div className={a.buttons}>
            <button type="submit" className={a.primary} disabled={!ready}>
              Send request
            </button>
            <a className={a.secondary} href={CONTACT.xUrl} target="_blank" rel="noreferrer">
              Ask on X
            </a>
          </div>
          {sent && <p className={s.sent}>Your mail app should have opened with the request filled in. Send it from there and we&apos;ll be in touch.</p>}
        </>
      )}
    </form>
  );
}
