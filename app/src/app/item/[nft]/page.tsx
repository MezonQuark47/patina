import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { fromRaw } from "@/chain/amount";
import { explorer } from "@/chain/network";
import { getConfig, getPiece, type Mark } from "@/chain/server";
import { TradePanel } from "@/components/item/TradePanel";
import { Artwork } from "@/components/piece/Artwork";
import { pieceName } from "@/components/piece/PieceCard";
import { Colophon } from "@/components/shell/Colophon";
import { accession, short, slot } from "@/lib/format";
import { isAddress } from "@/lib/limit";
import s from "./item.module.css";

export const dynamic = "force-dynamic";

export async function generateMetadata(props: PageProps<"/item/[nft]">): Promise<Metadata> {
  const { nft } = await props.params;
  const detail = isAddress(nft) ? await getPiece(nft).catch(() => null) : null;
  return { title: detail ? pieceName(detail.piece) : "Piece" };
}

const VERB: Record<Mark["kind"], string> = {
  minted: "Cast",
  listed: "Offered",
  repriced: "Repriced",
  withdrawn: "Withdrawn",
  sold: "Sold",
  moved: "Moved",
};

export default async function ItemPage(props: PageProps<"/item/[nft]">) {
  const { nft } = await props.params;
  if (!isAddress(nft)) notFound();

  const [detail, config] = await Promise.all([getPiece(nft), getConfig().catch(() => null)]);
  if (!detail) notFound();

  const { piece, listing, collection, marks } = detail;
  const name = pieceName(piece);
  const open = listing?.open ?? false;

  return (
    <>
      <main className={s.item}>
        <div className={s.gallery}>
          <figure className={s.frame}>
            <Artwork meta={piece.meta} address={piece.address} alt={name} size={1100} />
          </figure>
          <figcaption className={s.caption}>
            <span>{accession(piece.mint, piece.id)}</span>
            <span>{piece.meta.image ? "Image" : "Generative plate, rendered from its seed"}</span>
          </figcaption>
        </div>

        <article className={s.text}>
          <p className={s.kicker}>
            <Link href="/market">Market</Link>
            <span>/</span>
            <Link href={`/collection/${piece.mint}`}>{piece.meta.collection ?? "Unnamed collection"}</Link>
            <span>/</span>
            No. {piece.id}
          </p>
          <h1 className={s.name}>{name}</h1>
          {piece.meta.description && <p className={s.desc}>{piece.meta.description}</p>}

          <dl className={s.people}>
            <div>
              <dt>{open ? "Seller" : "Owner"}</dt>
              <dd>
                <Link href={`/u/${open ? listing!.seller : piece.owner}`}>{short(open ? listing!.seller : piece.owner, 6, 6)}</Link>
              </dd>
            </div>
            <div>
              <dt>Last sale</dt>
              <dd>
                {listing && BigInt(listing.sales) > 0n
                  ? `${fromRaw(BigInt(listing.lastPrice), listing.lastCurrency)} ${listing.lastCurrency}`
                  : "Never sold"}
              </dd>
            </div>
            <div>
              <dt>Times sold</dt>
              <dd>{listing?.sales ?? "0"}</dd>
            </div>
          </dl>

          <TradePanel
            piece={{ address: piece.address, mint: piece.mint, owner: piece.owner, transferable: piece.transferable, name }}
            listing={
              listing
                ? { open: listing.open, seller: listing.seller, payout: listing.payout, price: listing.price, currency: listing.currency }
                : null
            }
            config={config ? { feeBps: config.feeBps, treasury: config.treasury, treasuryUsd: config.treasuryUsd, usdMint: config.usdMint } : null}
          />

          <section className={s.block}>
            <h2 className={s.h2}>Provenance</h2>
            {marks.length ? (
              <ol className={s.marks}>
                {[...marks].reverse().map((m) => (
                  <li key={`${m.signature}-${m.kind}`}>
                    <span className={s.verb} data-kind={m.kind}>
                      {VERB[m.kind]}
                    </span>
                    {m.actor ? (
                      <Link href={`/u/${m.actor}`} className={s.who}>
                        {short(m.actor)}
                      </Link>
                    ) : (
                      <span className={s.who}>—</span>
                    )}
                    <span className={s.amt}>{m.price && m.currency ? `${fromRaw(BigInt(m.price), m.currency)} ${m.currency}` : ""}</span>
                    <a className={s.slot} href={explorer.tx(m.signature)} target="_blank" rel="noreferrer">
                      slot {slot(m.slot)}
                    </a>
                  </li>
                ))}
              </ol>
            ) : (
              <p className={s.muted}>No history found yet.</p>
            )}
          </section>

          <section className={s.block}>
            <h2 className={s.h2}>Record</h2>
            <dl className={s.record}>
              <div>
                <dt>Piece account</dt>
                <dd>
                  <a href={explorer.address(piece.address)} target="_blank" rel="noreferrer">
                    {short(piece.address, 10, 8)}
                  </a>
                </dd>
              </div>
              <div>
                <dt>Collection</dt>
                <dd>
                  <a href={explorer.address(piece.mint)} target="_blank" rel="noreferrer">
                    {short(piece.mint, 10, 8)}
                  </a>
                  {collection && <span className={s.muted}> · {collection.supply} minted</span>}
                </dd>
              </div>
              <div>
                <dt>Owner transfers</dt>
                <dd>{piece.transferable ? "Allowed" : "Locked by the collection"}</dd>
              </div>
              <div>
                <dt>Metadata</dt>
                <dd className={s.uri}>{piece.uri || "—"}</dd>
              </div>
            </dl>
          </section>
        </article>
      </main>
      <Colophon />
    </>
  );
}
