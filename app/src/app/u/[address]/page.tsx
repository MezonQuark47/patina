import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { explorer } from "@/chain/network";
import { getConfig, getProfile, getWalletProfile, pieceOf } from "@/chain/server";
import { EditProfile } from "@/components/profile/EditProfile";
import { Artwork } from "@/components/piece/Artwork";
import { ProfileView } from "@/components/profile/ProfileView";
import { Avatar } from "@/components/shell/Avatar";
import { Colophon } from "@/components/shell/Colophon";
import { CopyText } from "@/components/shell/CopyText";
import { short } from "@/lib/format";
import { isAddress } from "@/lib/limit";
import s from "./profile.module.css";

export const dynamic = "force-dynamic";

export async function generateMetadata(props: PageProps<"/u/[address]">): Promise<Metadata> {
  const { address } = await props.params;
  if (!isAddress(address)) return { title: "Profile" };
  const card = await getWalletProfile(address).catch(() => null);
  return { title: card?.name ? `${card.name} (${short(address)})` : short(address) };
}

export default async function ProfilePage(props: PageProps<"/u/[address]">) {
  const { address } = await props.params;
  if (!isAddress(address)) notFound();
  const [profile, card, config] = await Promise.all([getProfile(address), getWalletProfile(address).catch(() => null), getConfig().catch(() => null)]);
  // A profile picture only shows while the wallet still holds that piece (in hand or on its own listing).
  const owned = new Set([...profile.held.map((p) => p.address), ...profile.listed.map((l) => l.nft)]);
  const avatar = card?.avatar && owned.has(card.avatar) ? await pieceOf(card.avatar).catch(() => null) : null;

  return (
    <>
      <main className={s.page}>
        <header className={s.head}>
          <div className={s.banner} aria-hidden>
            <Avatar address={address} size={2000} />
          </div>
          <div className={s.identity}>
            <span className={s.ring}>
              {avatar ? (
                <span className={s.pic}>
                  <Artwork meta={avatar.meta} address={avatar.address} alt="" size={320} />
                </span>
              ) : (
                <Avatar address={address} size={132} />
              )}
            </span>
            <div className={s.titles}>
              <h1 className={s.name}>{card?.name ?? short(address, 6, 5)}</h1>
              {card?.bio && <p className={s.bio}>{card.bio}</p>}
              <p className={s.meta}>
                <CopyText value={address} label={short(address, 10, 8)} />
                <a href={explorer.address(address)} target="_blank" rel="noreferrer">
                  View on Thru Scan ↗
                </a>
                {card?.website && (
                  <a href={card.website} target="_blank" rel="noreferrer nofollow ugc">
                    {card.website.replace(/^https:[/][/]/, "").replace(/[/]$/, "")} ↗
                  </a>
                )}
                {card?.x && (
                  <a href={`https://x.com/${card.x}`} target="_blank" rel="noreferrer nofollow ugc">
                    @{card.x} ↗
                  </a>
                )}
              </p>
              <div className={s.edit}>
                <EditProfile
                  address={address}
                  profile={card}
                  pieces={profile.held.map((p) => ({ address: p.address, name: p.meta.name ?? `#${p.id}` }))}
                />
              </div>
            </div>
            <dl className={s.counts}>
              <div>
                <dt>Collected</dt>
                <dd>{profile.held.length}</dd>
              </div>
              <div>
                <dt>Listed</dt>
                <dd>{profile.listed.length + profile.auctions.filter((a) => a.seller === address).length}</dd>
              </div>
              <div>
                <dt>Created</dt>
                <dd>{profile.collections.length}</dd>
              </div>
            </dl>
          </div>
        </header>
        <ProfileView address={address} profile={profile} usdMint={config?.usdMint ?? null} />
      </main>
      <Colophon />
    </>
  );
}
