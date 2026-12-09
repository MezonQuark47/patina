import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { fromRaw } from "@/chain/amount";
import { explorer, type Currency } from "@/chain/network";
import { getActivity, getCollection } from "@/chain/server";
import { CollectionView } from "@/components/collection/CollectionView";
import { LivePlate } from "@/components/plate/LivePlate";
import { Avatar } from "@/components/shell/Avatar";
import { Colophon } from "@/components/shell/Colophon";
import { short } from "@/lib/format";
import { isAddress } from "@/lib/limit";
import { LiveRefresh } from "@/live/LiveRefresh";
import s from "./collection.module.css";

export const dynamic = "force-dynamic";

export async function generateMetadata(props: PageProps<"/collection/[mint]">): Promise<Metadata> {
  const { mint } = await props.params;
  const detail = isAddress(mint) ? await getCollection(mint).catch(() => null) : null;
  return { title: detail?.name ?? "Collection" };
}

const money = (raw: string | null, c: Currency) => (raw === null ? "—" : fromRaw(BigInt(raw), c));

export default async function CollectionPage(props: PageProps<"/collection/[mint]">) {
  const { mint } = await props.params;
  if (!isAddress(mint)) notFound();
  const [detail, activity] = await Promise.all([getCollection(mint), getActivity().catch(() => [])]);
  if (!detail) notFound();

  const { stats } = detail;
  const listedShare = detail.items.length ? Math.round((stats.listed / detail.items.length) * 100) : 0;

  return (
    <>
      <LiveRefresh mint={mint} />
      <main>
        <header className={s.head}>
          <div className={s.banner}>
            <LivePlate seed={`collection:${mint}`} className={s.plate} />
          </div>
          <div className={s.title}>
            <p className={s.kicker}>
              <Link href="/market">Market</Link>
              <span>/</span>
              Collection
            </p>
            <h1 className={s.name}>{detail.name ?? "Unnamed collection"}</h1>
            <p className={s.by}>
              <Link href={`/u/${detail.authority}`}>
                <Avatar address={detail.authority} size={24} />
                Opened by {short(detail.authority)}
              </Link>
              {detail.profile?.royaltyBps ? <span className={s.royalty}>{detail.profile.royaltyBps / 100}% creator royalty</span> : null}
              <a href={explorer.address(mint)} target="_blank" rel="noreferrer">
                {short(mint, 6, 6)} →
              </a>
            </p>
          </div>
        </header>

        <dl className={s.stats}>
          <div>
            <dt>Pieces</dt>
            <dd>{detail.minted}</dd>
          </div>
          <div>
            <dt>Listed</dt>
            <dd>
              {stats.listed} <small>{listedShare}%</small>
            </dd>
          </div>
          <div>
            <dt>Holders</dt>
            <dd>{stats.owners}</dd>
          </div>
          <div>
            <dt>Floor · THRUSD</dt>
            <dd>{money(stats.floor.THRUSD, "THRUSD")}</dd>
          </div>
          <div>
            <dt>Floor · THRU</dt>
            <dd>{money(stats.floor.THRU, "THRU")}</dd>
          </div>
          <div>
            <dt>Volume · THRUSD</dt>
            <dd>{money(stats.volume.THRUSD, "THRUSD")}</dd>
          </div>
          <div>
            <dt>Sales</dt>
            <dd>{stats.sales}</dd>
          </div>
        </dl>

        <CollectionView detail={detail} activity={activity.filter((a) => a.piece?.mint === mint)} />
      </main>
      <Colophon />
    </>
  );
}
