import type { LiveRow } from "@/chain/live";
import { fromRaw } from "@/chain/amount";
import type { Holdings } from "@/chain/server";
import { short } from "@/lib/format";
import type { Followed } from "@/wallet/useFollowed";

export type Notice = {
  id: string;
  at: number;
  nft: string;
  title: string;
  body: string;
  /** Needs the reader to act: outbid, or an offer to answer. */
  urgent: boolean;
};

/** What a wallet had a stake in just before the event, read from its holdings. */
export type Stakes = {
  /** Pieces it holds, has on the shelf, or is auctioning. */
  own: Set<string>;
  /** Auctions it is leading. */
  leading: Set<string>;
  /** Pieces it has an open offer on. */
  offered: Set<string>;
  /** Collections it created, drops included. */
  created: Set<string>;
};

export function stakesOf(me: string, h: Holdings | null): Stakes {
  return {
    own: new Set([
      ...(h?.held ?? []).map((p) => p.address),
      ...(h?.listed ?? []).map((l) => l.nft),
      ...(h?.auctions ?? []).filter((a) => a.seller === me).map((a) => a.nft),
    ]),
    leading: new Set((h?.auctions ?? []).filter((a) => a.bidder === me).map((a) => a.nft)),
    offered: new Set((h?.offersMade ?? []).map((o) => o.nft)),
    created: new Set((h?.collections ?? []).map((c) => c.address)),
  };
}

export const touches = (row: LiveRow, me: string, s: Stakes) =>
  row.actor === me || s.own.has(row.nft) || s.leading.has(row.nft) || s.offered.has(row.nft) || Boolean(row.piece && s.created.has(row.piece.mint));

/**
 * Turns a market event into a notice for this wallet, or null when it is
 * none of the wallet's business. The wallet's own actions are left out; it
 * already saw those confirm.
 */
export function noticeFor(row: LiveRow, me: string, s: Stakes, watched: Set<string>, followed: Followed[] = []): Notice | null {
  const name = row.piece?.meta.name ?? `Piece ${short(row.nft)}`;
  const price = row.currency ? `${fromRaw(BigInt(row.price), row.currency)} ${row.currency}` : "";
  const make = (title: string, body: string, urgent = false): Notice => ({ id: row.id, at: row.at ?? Date.now(), nft: row.nft, title, body, urgent });

  if (row.actor === me) {
    if (row.kind !== "sold") return null;
    if (s.leading.has(row.nft)) return make(`You won ${name}`, `The auction settled at ${price}. The piece is in your wallet.`);
    if (s.offered.has(row.nft)) return make(`Offer accepted: ${name}`, `Your ${price} offer went through. The piece is in your wallet.`);
    return null;
  }

  switch (row.kind) {
    case "sold":
      if (s.own.has(row.nft)) return make(`${name} sold`, `${short(row.actor)} paid ${price}.`);
      if (s.offered.has(row.nft)) return make(`${name} sold to someone else`, `It went for ${price}. Your offer is still in the vault; withdraw it from your vault.`, true);
      break;
    case "bid":
      if (s.leading.has(row.nft)) return make(`Outbid on ${name}`, `${short(row.actor)} bid ${price}. Your bid is back in your wallet.`, true);
      if (s.own.has(row.nft)) return make(`New bid on ${name}`, `${short(row.actor)} bid ${price}.`);
      break;
    case "offered":
      if (s.own.has(row.nft)) return make(`Offer on ${name}`, `${short(row.actor)} offered ${price}.`, true);
      break;
    case "minted":
      if (row.piece && s.created.has(row.piece.mint)) {
        return make(`Minted from your drop: ${name}`, row.price === "0" ? `${short(row.actor)} minted it for free.` : `${short(row.actor)} paid ${price}.`);
      }
      break;
  }

  if (!watched.has(row.nft)) return collectionNotice(row, followed, name, price, make);
  switch (row.kind) {
    case "listed":
      return make(`${name} is on the shelf`, `Listed at ${price}.`);
    case "repriced":
      return make(`${name} repriced`, `Now ${price}.`);
    case "auctioned":
      return make(`${name} is up for auction`, `Bidding opens at ${price}.`);
    case "bid":
      return make(`Bid on ${name}`, `${short(row.actor)} bid ${price}.`);
    case "sold":
      return make(`${name} sold`, `It went for ${price}.`);
    default:
      return null;
  }
}

/**
 * News from a followed collection: a price alert when something is listed at or
 * under the reader's target, otherwise a plain note that something new is up.
 */
function collectionNotice(
  row: LiveRow,
  followed: Followed[],
  name: string,
  price: string,
  make: (title: string, body: string, urgent?: boolean) => Notice,
): Notice | null {
  const f = row.piece && followed.find((x) => x.mint === row.piece!.mint);
  if (!f || !row.currency) return null;
  if (row.kind === "listed" || row.kind === "repriced") {
    if (f.alert) {
      if (f.alert.currency !== row.currency || BigInt(row.price) > BigInt(f.alert.price)) return null;
      const target = `${fromRaw(BigInt(f.alert.price), f.alert.currency)} ${f.alert.currency}`;
      return make(`Price alert: ${f.name}`, `${name} is listed at ${price}, at or under your ${target} alert.`, true);
    }
    return make(`New in ${f.name}`, `${name} ${row.kind === "listed" ? "listed" : "repriced"} at ${price}.`);
  }
  if (row.kind === "auctioned" && !f.alert) return make(`Auction in ${f.name}`, `${name} is up for auction from ${price}.`);
  return null;
}
