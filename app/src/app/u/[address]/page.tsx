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
  return { title: isAddress(address) ? short(address) : "Collector" };
}

export default async function ProfilePage(props: PageProps<"/u/[address]">) {
  const { address } = await props.params;
  if (!isAddress(address)) notFound();
  const profile = await getProfile(address);

  return (
    <>
      <main>
        <header className={s.head}>
          <Avatar address={address} size={112} />
          <div>
            <p className={s.kicker}>Collector</p>
            <h1 className={s.name}>{short(address, 6, 5)}</h1>
            <p className={s.meta}>
              <CopyText value={address} label="Copy address" />
              <a href={explorer.address(address)} target="_blank" rel="noreferrer">
                Thru Scan →
              </a>
            </p>
          </div>
          <dl className={s.counts}>
            <div>
              <dt>Holding</dt>
              <dd>{profile.held.length}</dd>
            </div>
            <div>
              <dt>On the shelf</dt>
              <dd>{profile.listed.length}</dd>
            </div>
            <div>
              <dt>Collections</dt>
              <dd>{profile.collections.length}</dd>
            </div>
          </dl>
        </header>
        <ProfileView address={address} profile={profile} />
      </main>
      <Colophon />
    </>
  );
}
