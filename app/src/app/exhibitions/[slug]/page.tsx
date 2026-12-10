import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { fromRaw } from "@/chain/amount";
import { getExhibition } from "@/chain/exhibitions";
import type { CollectionItem } from "@/chain/server";
import { Artwork } from "@/components/piece/Artwork";
import { Colophon } from "@/components/shell/Colophon";
import { short } from "@/lib/format";
import { showDates } from "../dates";
import s from "../exhibitions.module.css";

export const dynamic = "force-dynamic";

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

export async function generateMetadata(props: PageProps<"/exhibitions/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const show = await getExhibition(slug).catch(() => null);
  return show ? { title: show.title, description: show.dek } : { title: "Exhibition" };
}

function status(item: CollectionItem) {
  if (item.auction) {
    const bid = item.auction.bid !== "0";
    return `${bid ? "Top bid" : "Reserve"} ${fromRaw(BigInt(bid ? item.auction.bid : item.auction.reserve), item.auction.currency)} ${item.auction.currency}`;
  }
  if (item.listing) return `Buy now ${fromRaw(BigInt(item.listing.price), item.listing.currency)} ${item.listing.currency}`;
  return "Not for sale";
}

export default async function ExhibitionPage(props: PageProps<"/exhibitions/[slug]">) {
  const { slug } = await props.params;
  const show = await getExhibition(slug);
  if (!show) notFound();
  const dates = showDates(show);
  const [first, ...rest] = show.essay;

  return (
    <>
      <main className={s.show}>
        <header className={s.hero}>
          <div className={s.heroText}>
            <Link href="/exhibitions" className={s.back}>
              Exhibitions
            </Link>
            <span className={s.status}>{dates.state}</span>
            <h1>{show.title}</h1>
            <p className={s.dek}>{show.dek}</p>
            <dl className={s.facts}>
              <div>
                <dt>Dates</dt>
                <dd>{dates.text}</dd>
              </div>
              <div>
                <dt>Works</dt>
                <dd>{show.count}</dd>
              </div>
              <div>
                <dt>Curated by</dt>
                <dd>{show.curator}</dd>
              </div>
            </dl>
          </div>
          <div className={s.heroArt}>
            {show.cover && (
              <Link href={`/item/${show.cover.address}`} className={s.frame}>
                <Artwork meta={show.cover.meta} address={show.cover.address} alt={show.cover.meta.name ?? "Cover work"} size={1100} />
              </Link>
            )}
          </div>
        </header>

        <section className={s.essay}>
          {first && <p className={s.lede}>{first}</p>}
          <div className={s.columns}>
            {rest.map((p, i) => (
              <p key={i}>{p}</p>
            ))}
          </div>
        </section>

        {show.rooms.map((room, i) => (
          <section key={room.title} className={s.room} aria-labelledby={`room-${i}`}>
            <div className={s.roomText}>
              <span className={s.roomNo}>Room {ROMAN[i] ?? i + 1}</span>
              <h2 id={`room-${i}`}>{room.title}</h2>
              <p>{room.text}</p>
              {room.name && (
                <Link href={`/collection/${room.collection}`} className={s.roomLink}>
                  From {room.name} →
                </Link>
              )}
            </div>
            <div className={s.wall}>
              {room.items.map((item) => (
                <Link key={item.address} href={`/item/${item.address}`} className={s.work}>
                  <div className={s.workArt}>
                    <Artwork meta={item.meta} address={item.address} alt={item.meta.name ?? `#${item.id}`} size={700} />
                  </div>
                  <div className={s.label}>
                    <b>{item.meta.name ?? `#${item.id}`}</b>
                    <span>
                      {room.name ?? "Untitled collection"}, no. {item.id}
                    </span>
                    <span>Held by {short(item.holder)}</span>
                    <em data-sale={Boolean(item.listing || item.auction) || undefined}>{status(item)}</em>
                  </div>
                </Link>
              ))}
              {!room.items.length && <p className={s.gone}>The works for this room have left the collection.</p>}
            </div>
          </section>
        ))}
      </main>
      <Colophon />
    </>
  );
}
