import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getCollectionAnalytics, similarCollections } from "@/chain/explore";
import { explorer } from "@/chain/network";
import { getActivity, getCollection } from "@/chain/server";
import { CollectionView } from "@/components/collection/CollectionView";
import { Follow } from "@/components/collection/Follow";
import { Artwork } from "@/components/piece/Artwork";
import { Avatar } from "@/components/shell/Avatar";
import { Colophon } from "@/components/shell/Colophon";
import { Report } from "@/components/shell/Report";
import { short } from "@/lib/format";
import { isAddress } from "@/lib/limit";
import { pairText } from "@/lib/price";
import { LiveRefresh } from "@/live/LiveRefresh";
import s from "./collection.module.css";

export const dynamic = "force-dynamic";

export async function generateMetadata(props: PageProps<"/collection/[mint]">): Promise<Metadata> {
  const { mint } = await props.params;
  const detail = isAddress(mint) ? await getCollection(mint).catch(() => null) : null;
  return { title: detail?.name ?? "Collection" };
}

export default async function CollectionPage(props: PageProps<"/collection/[mint]">) {
  const { mint } = await props.params;
  if (!isAddress(mint)) notFound();
  const [detail, activity] = await Promise.all([getCollection(mint), getActivity().catch(() => [])]);
  if (!detail) notFound();
  const [analytics, lookalikes] = await Promise.all([getCollectionAnalytics(detail), similarCollections(mint, detail.name)]);
  const currencies = (["THRUSD", "THRU"] as const).filter((c) => detail.items.some((i) => (i.listing?.currency ?? i.auction?.currency) === c));

  const { stats } = detail;
  const cover = detail.items.find((i) => i.listing || i.auction) ?? detail.items[0];
  const listedShare = detail.items.length ? Math.round((stats.listed / detail.items.length) * 100) : 0;
  const ownerShare = detail.items.length ? Math.round((stats.owners / detail.items.length) * 100) : 0;
  const royalty = detail.profile?.royaltyBps ?? 0;

  return (
    <>
      <LiveRefresh mint={mint} />
      <main className={s.page}>
        <header className={s.head}>
          <div className={s.banner} aria-hidden>
            {cover && <Artwork meta={cover.meta} address={cover.address} alt="" size={900} />}
          </div>
          <div className={s.identity}>
            <div className={s.logo}>{cover && <Artwork meta={cover.meta} address={cover.address} alt="" size={320} />}</div>
            <div className={s.titles}>
              <h1 className={s.name}>{detail.name ?? "Untitled collection"}</h1>
              <p className={s.by}>
                <Link href={`/u/${detail.authority}`}>
                  <Avatar address={detail.authority} size={22} />
                  By <b>{short(detail.authority)}</b>
                </Link>
              </p>
            </div>
            <div className={s.actions}>
              <Follow mint={mint} name={detail.name ?? "Untitled collection"} currencies={[...currencies]} />
              <Report kind="collection" name={detail.name ?? "Untitled collection"} address={mint} />
            </div>
          </div>
        </header>

        {lookalikes.length > 0 && (
          <aside className={s.caution} role="note">
            <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden>
              <path d="M10 2.5 18 16.5H2Z" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
              <path d="M10 8v4M10 14.2v.3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
            </svg>
            <p>
              <b>
                {lookalikes.length === 1 ? "Another collection has" : `${lookalikes.length} other collections have`} a name close to this one.
              </b>{" "}
              Names on Patina are not unique. Before you buy, check the creator and contract address match the project you mean.{" "}
              {lookalikes.slice(0, 3).map((l, i) => (
                <span key={l.address}>
                  {i > 0 && ", "}
                  <Link href={`/collection/${l.address}`}>
                    {l.name} ({short(l.address, 4, 4)})
                  </Link>
                </span>
              ))}
            </p>
          </aside>
        )}

        <div className={s.meta}>
          <ul className={s.badges}>
            <li>Thru</li>
            <li>{detail.minted} items</li>
            <li>Creator earnings {royalty ? `${royalty / 100}%` : "0%"}</li>
            <li>
              <a href={explorer.address(mint)} target="_blank" rel="noreferrer">
                Contract {short(mint, 5, 4)} ↗
              </a>
            </li>
          </ul>
          <dl className={s.stats}>
            <div>
              <dt>Floor price</dt>
              <dd>{pairText(stats.floor)}</dd>
            </div>
            <div>
              <dt>Total volume</dt>
              <dd>{pairText(stats.volume, "0")}</dd>
            </div>
            <div>
              <dt>Sales</dt>
              <dd>{stats.sales}</dd>
            </div>
            <div>
              <dt>Listed</dt>
              <dd>{listedShare}%</dd>
            </div>
            <div>
              <dt>Owners</dt>
              <dd>
                {stats.owners} <small>({ownerShare}% unique)</small>
              </dd>
            </div>
          </dl>
        </div>

        <CollectionView detail={detail} analytics={analytics} activity={activity.filter((a) => a.piece?.mint === mint)} />
      </main>
      <Colophon />
    </>
  );
}
