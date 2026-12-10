"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import type { WalletProfile } from "@/chain/accounts";
import { Status } from "@/components/item/TradePanel";
import { Popover } from "@/components/shell/Popover";
import { profileCall } from "@/wallet/trade";
import { useSession, useTx } from "@/wallet/useSession";
import a from "@/components/shell/actions.module.css";

const bytes = (v: string) => new TextEncoder().encode(v.trim()).length;

/** Shown on your own profile only. Everything here is written to Thru and public. */
export function EditProfile({ address, profile, pieces }: { address: string; profile: WalletProfile | null; pieces: { address: string; name: string }[] }) {
  const { address: me } = useSession();
  if (me !== address) return null;
  return (
    <Popover label="Edit profile" className={a.action} button={<>Edit profile</>}>
      {(close) => <Form address={address} profile={profile} pieces={pieces} close={close} />}
    </Popover>
  );
}

function Form({ address, profile, pieces, close }: { address: string; profile: WalletProfile | null; pieces: { address: string; name: string }[]; close: () => void }) {
  const router = useRouter();
  const { thru } = useSession();
  const { state, run, busy } = useTx();
  const [name, setName] = useState(profile?.name ?? "");
  const [bio, setBio] = useState(profile?.bio ?? "");
  const [website, setWebsite] = useState(profile?.website ?? "");
  const [x, setX] = useState(profile?.x ?? "");
  const [avatar, setAvatar] = useState(profile?.avatar && pieces.some((p) => p.address === profile.avatar) ? profile.avatar : "");

  const handle = x.trim().replace(/^@/, "");
  const problems = [
    bytes(name) > 32 && "The name is longer than 32 bytes.",
    bytes(bio) > 160 && "The bio is longer than 160 bytes.",
    website.trim() && !/^https:\/\/[^\s<>"]+$/.test(website.trim()) && "The website has to start with https://.",
    bytes(website) > 96 && "The website address is too long.",
    handle && !/^[A-Za-z0-9_]{1,15}$/.test(handle) && "That is not an X handle.",
  ].filter(Boolean) as string[];

  const save = async () => {
    if (!thru || problems.length) return;
    const sig = await run(await profileCall(thru, address, { avatar: avatar || null, name, bio, website: website.trim(), x: handle }));
    if (!sig) return;
    await fetch("/api/refresh", { method: "POST", body: JSON.stringify({ owner: address }) }).catch(() => undefined);
    router.refresh();
    setTimeout(close, 900);
  };

  return (
    <form
      className={a.form}
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <div>
        <p className={a.title}>Edit profile</p>
        <p className={a.note}>Saved on Thru, so anyone can read it. Your address always shows next to your name.</p>
      </div>
      <label className={a.field}>
        <span>Display name</span>
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder="How collectors see you" aria-invalid={bytes(name) > 32} />
      </label>
      <label className={a.field}>
        <span>Bio</span>
        <textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} placeholder="A line or two about you" />
      </label>
      <label className={a.field}>
        <span>Profile picture</span>
        <select value={avatar} onChange={(e) => setAvatar(e.target.value)}>
          <option value="">Colour from my address</option>
          {pieces.map((p) => (
            <option key={p.address} value={p.address}>
              {p.name}
            </option>
          ))}
        </select>
      </label>
      <label className={a.field}>
        <span>Website</span>
        <input value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="https://" />
      </label>
      <label className={a.field}>
        <span>X</span>
        <input value={x} onChange={(e) => setX(e.target.value)} placeholder="@handle" />
      </label>
      {problems.map((p) => (
        <p key={p} className={a.error}>
          {p}
        </p>
      ))}
      <button type="submit" className={a.primary} disabled={busy || problems.length > 0}>
        Save profile
      </button>
      <Status state={state} />
    </form>
  );
}
