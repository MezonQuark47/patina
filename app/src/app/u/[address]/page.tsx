import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { explorer } from "@/chain/network";
import { getProfile } from "@/chain/server";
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
  return { title: isAddress(address) ? short(address) : "Profile" };
}

export default async function ProfilePage(props: PageProps<"/u/[address]">) {
  const { address } = await props.params;
  if (!isAddress(address)) notFound();
  const profile = await getProfile(address);

  return (
    <>
      <main className={s.page}>
        <header className={s.head}>
          <div className={s.banner} aria-hidden>
            <Avatar address={address} size={2000} />
          </div>
          <div className={s.identity}>
            <span className={s.ring}>
              <Avatar address={address} size={132} />
            </span>
            <div className={s.titles}>
              <h1 className={s.name}>{short(address, 6, 5)}</h1>
              <p className={s.meta}>
                <CopyText value={address} label={short(address, 10, 8)} />
                <a href={explorer.address(address)} target="_blank" rel="noreferrer">
                  View on Thru Scan ↗
                </a>
              </p>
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
        <ProfileView address={address} profile={profile} />
      </main>
      <Colophon />
    </>
  );
}
