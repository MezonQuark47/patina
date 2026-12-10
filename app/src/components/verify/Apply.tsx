"use client";

import Link from "next/link";
import { useState } from "react";

import { CONTACT, mailto } from "@/lib/contact";
import { short } from "@/lib/format";
import { useHoldings } from "@/wallet/useHoldings";
import { useSession } from "@/wallet/useSession";
import a from "@/components/shell/actions.module.css";
import s from "./Apply.module.css";

const HANDLE = /^@?[A-Za-z0-9_]{1,15}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function Apply() {
  const { address, signIn, isConnecting } = useSession();
  const { data, loading } = useHoldings(address);
  const [picked, setPicked] = useState("");
  const [site, setSite] = useState("");
  const [x, setX] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [sent, setSent] = useState(false);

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

  const collections = data?.collections ?? [];
  const chosen = collections.find((c) => c.address === picked) ?? collections[0] ?? null;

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

  const siteOk = !site.trim() || /^https:\/\/[^\s]+\.[^\s]+$/.test(site.trim());
  const xOk = !x.trim() || HANDLE.test(x.trim());
  const emailOk = EMAIL.test(email.trim());
  const ready = siteOk && xOk && emailOk && Boolean(site.trim() || x.trim());
  const missing = [
    !chosen.name && "a collection name",
    !chosen.hasProfile && "creator earnings",
    chosen.supply === "0" && "a first minted item",
  ].filter(Boolean) as string[];

  const body = [
    `Collection: ${chosen.name ?? "(no name yet)"}`,
    `Contract: ${chosen.address}`,
    `Creator wallet: ${address}`,
    `Items minted: ${chosen.supply}`,
    `Website: ${site.trim() || "-"}`,
    `X: ${x.trim() ? `@${x.trim().replace(/^@/, "")}` : "-"}`,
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
      <label className={a.field}>
        <span>Collection</span>
        <select value={chosen.address} onChange={(e) => setPicked(e.target.value)}>
          {collections.map((c) => (
            <option key={c.address} value={c.address}>
              {c.name ?? "Untitled collection"} · {short(c.address, 4, 4)}
            </option>
          ))}
        </select>
      </label>
      {missing.length > 0 && (
        <p className={s.todo}>
          Before we can verify it, add {missing.join(", ")} in{" "}
          <Link href="/studio" className={s.inline}>
            Create
          </Link>
          .
        </p>
      )}
      <div className={s.two}>
        <label className={a.field}>
          <span>Website</span>
          <input value={site} onChange={(e) => setSite(e.target.value)} placeholder="https://" aria-invalid={!siteOk} />
        </label>
        <label className={a.field}>
          <span>X account</span>
          <input value={x} onChange={(e) => setX(e.target.value)} placeholder="@yourproject" aria-invalid={!xOk} />
        </label>
      </div>
      <label className={a.field}>
        <span>Email for our reply</span>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@studio.com" aria-invalid={Boolean(email) && !emailOk} />
      </label>
      <label className={a.field}>
        <span>Anything we should know (optional)</span>
        <textarea rows={3} value={note} onChange={(e) => setNote(e.target.value.slice(0, 1500))} placeholder="Who you are, where the art comes from, links to past work" />
      </label>
      <p className={a.small}>
        Add the contract address <code>{short(chosen.address, 6, 6)}</code> to your website or X bio before you send, so we can match them.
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
    </form>
  );
}
