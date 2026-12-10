"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import type { CollectionInfo } from "@/chain/accounts";
import type { HeldCollection } from "@/chain/server";
import { Verified } from "@/components/shell/Verified";
import { infoCall, readInfo } from "@/wallet/trade";
import { useSession, useTx } from "@/wallet/useSession";
import s from "./Studio.module.css";

const bytes = (v: string) => new TextEncoder().encode(v.trim()).length;

/** What buyers read about the collection: a short description and where the project lives. */
export function CollectionDetails({ collection, name }: { collection: HeldCollection; name: string }) {
  const { address, thru } = useSession();
  const { state, run, busy } = useTx();
  const [loaded, setLoaded] = useState<CollectionInfo | null | undefined>(undefined);
  const [about, setAbout] = useState("");
  const [website, setWebsite] = useState("");
  const [x, setX] = useState("");
  const [discord, setDiscord] = useState("");
  const [tick, setTick] = useState(0);

  useEffect(() => {
    if (!thru) return;
    let live = true;
    readInfo(thru, collection.address).then((info) => {
      if (!live) return;
      setLoaded(info);
      setAbout(info?.about ?? "");
      setWebsite(info?.website ?? "");
      setX(info?.x ?? "");
      setDiscord(info?.discord ?? "");
    });
    return () => {
      live = false;
    };
  }, [thru, collection.address, tick]);

  if (!address || loaded === undefined) return null;

  const handle = x.trim().replace(/^@/, "");
  const invite = discord.trim().replace(/^https:\/\/(www\.)?discord(\.gg|\.com\/invite)\//, "");
  const problems = [
    bytes(about) > 200 && "The description is longer than 200 bytes.",
    website.trim() && !/^https:\/\/[^\s<>"]+$/.test(website.trim()) && "The website has to start with https://.",
    bytes(website) > 96 && "The website address is too long.",
    handle && !/^[A-Za-z0-9_]{1,15}$/.test(handle) && "That is not an X handle.",
    invite && !/^[A-Za-z0-9-]{2,32}$/.test(invite) && "Use the invite code, like discord.gg/abc123.",
  ].filter(Boolean) as string[];

  const linksChanged = Boolean(loaded?.verified) && (website.trim() !== (loaded?.website ?? "") || handle !== (loaded?.x ?? "") || invite !== (loaded?.discord ?? ""));

  const save = async () => {
    if (!thru || problems.length) return;
    const call = await infoCall(thru, collection.address, name, { about, website: website.trim(), x: handle, discord: invite });
    if (await run(call)) {
      await fetch("/api/refresh", { method: "POST", body: JSON.stringify({ mint: collection.address }) }).catch(() => undefined);
      setTick((t) => t + 1);
    }
  };

  return (
    <div className={s.settings}>
      <p className={s.k}>
        Description and links{" "}
        {loaded?.verified ? (
          <span className={s.badge}>
            <Verified size={14} /> Verified
          </span>
        ) : (
          <Link href="/verify" className={s.badgeLink}>
            Get verified →
          </Link>
        )}
      </p>
      <label className={s.field}>
        <span className={s.k}>Description</span>
        <textarea className={s.area} rows={3} value={about} onChange={(e) => setAbout(e.target.value)} placeholder="What the collection is, in a sentence or two" />
      </label>
      <label className={s.field}>
        <span className={s.k}>Website</span>
        <input value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://" />
      </label>
      <div className={s.pair}>
        <label className={s.field}>
          <span className={s.k}>X</span>
          <input value={x} onChange={(e) => setX(e.target.value)} placeholder="@handle" />
        </label>
        <label className={s.field}>
          <span className={s.k}>Discord invite</span>
          <input value={discord} onChange={(e) => setDiscord(e.target.value)} placeholder="discord.gg/…" />
        </label>
      </div>
      {problems.map((p) => (
        <p key={p} className={s.status} data-stage="error">
          {p}
        </p>
      ))}
      {linksChanged && <p className={s.muted}>Changing a link removes the verified badge until Patina checks the new one.</p>}
      <button className={s.save} onClick={save} disabled={busy || problems.length > 0}>
        Save description and links
      </button>
      {state.stage !== "idle" && (
        <p className={s.status} data-stage={state.stage}>
          {state.stage === "sign" ? "Confirm in your wallet" : state.stage === "submit" ? "Confirming on Thru" : state.stage === "done" ? "Saved" : state.message}
        </p>
      )}
    </div>
  );
}
