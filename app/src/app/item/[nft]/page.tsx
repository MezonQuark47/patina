import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { fromRaw } from "@/chain/amount";
import { explorer } from "@/chain/network";
import { getChainClock, getConfig, getPiece, getVault, type Mark } from "@/chain/server";
import { AuctionPanel, StartAuction } from "@/components/item/AuctionPanel";
import { GiftPanel } from "@/components/item/GiftPanel";
import { OffersPanel } from "@/components/item/OffersPanel";
import { PriceHistory } from "@/components/item/PriceHistory";
import { ShareBar } from "@/components/item/ShareBar";
import { TradePanel } from "@/components/item/TradePanel";
import { TraitGrid } from "@/components/item/TraitGrid";
import { Artwork } from "@/components/piece/Artwork";
import { PieceCard, pieceName } from "@/components/piece/PieceCard";
import { Ago } from "@/components/shell/Ago";
import { Colophon } from "@/components/shell/Colophon";
import { accession, short, slot } from "@/lib/format";
import { isAddress } from "@/lib/limit";
import { LiveRefresh } from "@/live/LiveRefresh";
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
  offered: "Offer made",
  unoffered: "Offer pulled",
  auctioned: "Auction opened",
  bid: "Bid",
  unsold: "Auction closed unsold",
  moved: "Moved",
};

export default async function ItemPage(props: PageProps<"/item/[nft]">) {
  const { nft } = await props.params;
  if (!isAddress(nft)) notFound();

  const [detail, config, vault, clock] = await Promise.all([
    getPiece(nft),
    getConfig().catch(() => null),
    getVault().catch(() => null),
    getChainClock().catch(() => null),
  ]);
  if (!detail) notFound();

  const { piece, listing, collection, marks, rank, traits, related, offers, profile, auction } = detail;
  const name = pieceName(piece);
  const open = listing?.open ?? false;
  const seller = auction?.seller ?? (open ? listing!.seller : null);
  const pieceRef = { address: piece.address, mint: piece.mint, name };
  const bids = auction
    ? marks
        .filter((m) => m.kind === "bid" && BigInt(m.slot || "0") >= BigInt(auction.startSlot))
        .reverse()
        .map((m) => ({ signature: m.signature, actor: m.actor, price: m.price, at: m.at }))
    : [];
  const tradeListing = listing
    ? { open: listing.open, seller: listing.seller, payout: listing.payout, price: listing.price, currency: listing.currency }
    : null;
  const tradeConfig = config
    ? { feeBps: config.feeBps, treasury: config.treasury, treasuryUsd: config.treasuryUsd, usdMint: config.usdMint }
    : null;
  const royalty = profile ? { bps: profile.royaltyBps, creator: profile.creator, creatorUsd: profile.creatorUsd } : null;

  return (
    <>
      <LiveRefresh nft={piece.address} />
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
          <div className={s.under}>
            {rank && (
              <span className={s.rank}>
                Rank {rank.position} <small>of {rank.of}</small>
              </span>
            )}
            <ShareBar address={piece.address} name={name} />
          </div>
          {piece.meta.description && <p className={s.desc}>{piece.meta.description}</p>}

          <dl className={s.people}>
            <div>
              <dt>{seller ? "Seller" : "Owner"}</dt>
              <dd>
                <Link href={`/u/${seller ?? piece.owner}`}>{short(seller ?? piece.owner, 6, 6)}</Link>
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
              <dt>Best offer</dt>
              <dd>{offers[0] ? `${fromRaw(BigInt(offers[0].price), offers[0].currency)} ${offers[0].currency}` : "None yet"}</dd>
            </div>
          </dl>

          {auction ? (
            <AuctionPanel piece={pieceRef} auction={auction} config={tradeConfig} royalty={royalty} vault={vault} history={bids} />
          ) : (
            <TradePanel
              piece={{ address: piece.address, mint: piece.mint, owner: piece.owner, transferable: piece.transferable, name, meta: piece.meta }}
              listing={tradeListing}
              config={tradeConfig}
              royalty={royalty}
              auctionForm={
                tradeConfig && vault ? <StartAuction piece={pieceRef} config={tradeConfig} royalty={royalty} clock={clock} /> : undefined
              }
            />
          )}

          <section className={s.block}>
            <h2 className={s.h2}>
              Offers {offers.length > 0 && <sup className={s.count}>{offers.length}</sup>}
            </h2>
            {auction ? (
              <p className={s.muted}>Offers open again once the auction closes. Any already made stay in the vault until withdrawn.</p>
            ) : (
              <OffersPanel
                piece={{ address: piece.address, mint: piece.mint, owner: piece.owner, name }}
                listing={tradeListing}
                offers={offers}
                config={tradeConfig}
                royalty={royalty}
                vault={vault}
                clock={clock}
              />
            )}
          </section>

          <GiftPanel piece={{ address: piece.address, mint: piece.mint, owner: piece.owner, transferable: piece.transferable, name }} />

          {traits.length > 0 && (
            <section className={s.block}>
              <h2 className={s.h2}>Traits</h2>
              <TraitGrid traits={traits} collection={piece.mint} />
            </section>
          )}

          <section className={s.block}>
            <h2 className={s.h2}>Price history</h2>
            <PriceHistory marks={marks} />
          </section>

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
                      <Ago at={m.at} fallback={`slot ${slot(m.slot)}`} />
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
                <dt>Creator royalty</dt>
                <dd>{profile?.royaltyBps ? `${profile.royaltyBps / 100}% on every resale` : "None set"}</dd>
              </div>
              <div>
                <dt>Collection authority</dt>
                <dd>
                  {collection ? (
                    <>
                      <Link href={`/u/${collection.authority}`}>{short(collection.authority, 6, 6)}</Link>
                      <span className={s.muted}> · can move, burn or rewrite any piece it issued, even one on sale</span>
                    </>
                  ) : (
                    "—"
                  )}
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
      {related.length > 0 && (
        <section className={s.related}>
          <header className={s.relatedHead}>
            <h2 className={s.h2}>More from {collection?.name ?? "this collection"}</h2>
            <Link href={`/collection/${piece.mint}`}>The whole collection →</Link>
          </header>
          <div className={s.relatedGrid}>
            {related.map((r) => (
              <PieceCard key={r.address} piece={r} price={r.listing?.price} currency={r.listing?.currency} seller={r.listing?.seller} rank={r.rank} note={r.listing ? undefined : "Not listed"} />
            ))}
          </div>
        </section>
      )}
      <Colophon />
    </>
  );
}
