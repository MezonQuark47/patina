"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useWallet } from "@thru/wallet/react";

import { fromRaw } from "@/chain/amount";
import { explorer } from "@/chain/network";
import type { ActivityRow, Piece } from "@/chain/server";
import { ActivityList } from "@/components/activity/ActivityList";
import { PieceCard, pieceName } from "@/components/piece/PieceCard";
import { short } from "@/lib/format";
import { useLive } from "@/live/LiveProvider";
import { stakesOf, touches } from "@/live/notices";
import { useHoldings } from "@/wallet/useHoldings";
import { useBalances } from "@/wallet/useSession";
import { useHidden } from "@/wallet/useHidden";
import { useWatchlist } from "@/wallet/useWatchlist";
import p from "@/components/profile/ProfileView.module.css";
import { HeldShelf, ListedShelf } from "./Bulk";
import { HeldFunds } from "./HeldFunds";
import { OffersTab } from "./OffersTab";
import { Watching } from "./Watching";
import s from "./Vault.module.css";

type Tab = "held" | "listed" | "offers" | "auctions" | "collections" | "activity" | "watching" | "hidden";
const TABS: Tab[] = ["held", "listed", "offers", "auctions", "collections", "activity", "watching", "hidden"];

/**
 * Your own profile: what visitors see, plus balances, the tools to list and
 * manage what you hold, your offers, your watchlist and what you've hidden.
 * Like a marketplace profile, it is one page; there is no separate account.
 */
export function OwnerView({ address, usdMint, activity }: { address: string; usdMint: string | null; activity: ActivityRow[] }) {
  const { deposits } = useWallet();
  const [refresh, setRefresh] = useState(0);
  const balances = useBalances(usdMint, refresh);
  const { data, loading, error, reload } = useHoldings(address);
  const [tab, setTab] = useState<Tab>("held");
  const [funding, setFunding] = useState<string | null>(null);
  const { list: watched } = useWatchlist();
  const hidden = useHidden();
  const catchUp = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Links like /u/<you>#offers (and the old /vault#offers) open straight onto that tab.
  useEffect(() => {
    const pick = () => {
      const hash = window.location.hash.slice(1) as Tab;
      if (TABS.includes(hash)) setTab(hash);
    };
    pick();
    window.addEventListener("hashchange", pick);
    return () => window.removeEventListener("hashchange", pick);
  }, []);

  useEffect(
    () => () => {
      if (catchUp.current) clearTimeout(catchUp.current);
    },
    [],
  );

  // Someone buying, bidding on or making an offer for one of these pieces reshuffles the tabs.
  useLive((row) => {
    if (!touches(row, address, stakesOf(address, data))) return;
    if (catchUp.current) clearTimeout(catchUp.current);
    catchUp.current = setTimeout(() => {
      reload();
      setRefresh((n) => n + 1);
    }, 1_200);
  });

  const addFunds = async () => {
    setFunding("Opening Add funds in your wallet…");
    try {
      const destination = await deposits.prepare();
      await deposits.ensureAccount({ destination });
      const result = await deposits.open({ destination });
      setFunding(result.status === "cancelled" ? null : "Funds are on the way. Balances will update in a moment.");
      setTimeout(() => setRefresh((n) => n + 1), 4000);
    } catch (err) {
      setFunding(String((err as Error)?.message ?? err));
    }
  };

  const shown = data?.held.filter((piece) => !hidden.isHidden(piece.address)) ?? [];
  const tucked = data?.held.filter((piece) => hidden.isHidden(piece.address)) ?? [];
  const hideButton = (piece: Piece) => (
    <button
      className={s.hide}
      onClick={() => hidden.toggle(piece.address)}
      aria-label={hidden.isHidden(piece.address) ? `Unhide ${pieceName(piece)}` : `Hide ${pieceName(piece)}`}
    >
      <svg viewBox="0 0 20 20" width="15" height="15" aria-hidden>
        <path d="M2.5 10s2.8-5 7.5-5 7.5 5 7.5 5-2.8 5-7.5 5-7.5-5-7.5-5Z" fill="none" stroke="currentColor" strokeWidth="1.4" />
        <circle cx="10" cy="10" r="2.2" fill="none" stroke="currentColor" strokeWidth="1.4" />
        {!hidden.isHidden(piece.address) && <path d="M3.5 16.5 16.5 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />}
      </svg>
      {hidden.isHidden(piece.address) ? "Unhide" : "Hide"}
    </button>
  );

  const counts: Record<Tab, number> = {
    held: shown.length,
    listed: data?.listed.length ?? 0,
    offers:
      (data?.offersMade.length ?? 0) +
      (data?.offersReceived.length ?? 0) +
      (data?.collectionOffersMade?.length ?? 0) +
      (data?.collectionOffersReceived?.length ?? 0),
    auctions: data?.auctions.length ?? 0,
    collections: data?.collections.length ?? 0,
    activity: activity.length,
    watching: watched.length,
    hidden: tucked.length,
  };
  const labels: Record<Tab, string> = {
    held: "Collected",
    listed: "Listings",
    offers: "Offers",
    auctions: "Auctions",
    collections: "Created",
    activity: "Activity",
    watching: "Watchlist",
    hidden: "Hidden",
  };

  const open = (next: Tab) => {
    setTab(next);
    history.replaceState(null, "", `#${next}`);
  };

  return (
    <section className={p.view}>
      <div className={s.ledger}>
        <div className={s.metal}>
          <span className={s.k}>THRU</span>
          <span className={s.big}>{balances ? fromRaw(balances.thru, "THRU") : "…"}</span>
          <a
            className={s.small}
            href={`https://dev.thru.org/faucet?asset=thru&network=betanet&recipientAddress=${address}&amount=10000`}
            target="_blank"
            rel="noreferrer"
          >
            Get test THRU from the faucet ↗
          </a>
        </div>
        <div className={s.metal}>
          <span className={s.k}>THRUSD</span>
          <span className={s.big}>{balances?.usd != null ? fromRaw(balances.usd, "THRUSD") : balances ? "No account" : "…"}</span>
          <button className={s.small} onClick={addFunds}>
            Add funds
          </button>
        </div>
        <div className={s.metal}>
          <span className={s.k}>Wallet</span>
          <a className={s.addr} href={explorer.address(address)} target="_blank" rel="noreferrer">
            {short(address, 8, 8)}
          </a>
          <button
            className={s.small}
            onClick={() => {
              setRefresh((n) => n + 1);
              reload();
            }}
          >
            Refresh balances and items
          </button>
        </div>
      </div>
      {funding && <p className={s.notice}>{funding}</p>}
      <HeldFunds refresh={refresh} />

      <div className={p.tabs} role="tablist">
        {TABS.filter((key) => key !== "hidden" || counts.hidden > 0 || tab === "hidden").map((key) => (
          <button key={key} role="tab" aria-selected={tab === key} onClick={() => open(key)}>
            {labels[key]} <span>{counts[key]}</span>
          </button>
        ))}
      </div>

      {tab === "watching" && <Watching />}
      {tab === "activity" && <ActivityList rows={activity} empty="No activity yet." />}

      {data && tab === "offers" && (
        <OffersTab
          made={data.offersMade}
          received={data.offersReceived}
          collectionMade={data.collectionOffersMade}
          collectionReceived={data.collectionOffersReceived}
        />
      )}

      {error && <p className={s.notice}>{error}</p>}
      {loading && !data && tab !== "watching" && tab !== "activity" && <p className={s.muted}>Loading your items from Thru…</p>}

      {data &&
        tab === "held" &&
        (shown.length ? (
          <HeldShelf pieces={shown} usdMint={usdMint} onChanged={reload} corner={hideButton} />
        ) : tucked.length ? (
          <Empty text="Everything you own is hidden." onClick={() => open("hidden")} cta="Show hidden items" />
        ) : (
          <Empty text="You don't own any NFTs yet." href="/market" cta="Explore NFTs" />
        ))}

      {data && tab === "hidden" && (
        <>
          <p className={s.muted}>
            Hidden items stay in your wallet and can still be listed or sold. They are only left out of your Collected tab in this browser.
          </p>
          {tucked.length ? (
            <div className={p.grid}>
              {tucked.map((piece) => (
                <PieceCard key={piece.address} piece={piece} note="Hidden" corner={hideButton(piece)} />
              ))}
            </div>
          ) : (
            <Empty text="Nothing is hidden." onClick={() => open("held")} cta="Back to Collected" />
          )}
        </>
      )}

      {data &&
        tab === "listed" &&
        (data.listed.length ? (
          <ListedShelf listings={data.listed} onChanged={reload} />
        ) : (
          <Empty text="You have no active listings." href="/studio/mint" cta="Mint something to list" />
        ))}

      {data &&
        tab === "auctions" &&
        (data.auctions.length ? (
          <div className={p.grid}>
            {data.auctions.map((a) => (
              <PieceCard
                key={a.address}
                piece={a.piece}
                auction={{ bid: a.bid, reserve: a.reserve, currency: a.currency, endsAt: a.endsAt }}
                note={a.seller === address ? "Your auction" : "You're the top bidder"}
              />
            ))}
          </div>
        ) : (
          <Empty text="You aren't running or leading any auctions." href="/market#auctions" cta="View live auctions" />
        ))}

      {data &&
        tab === "collections" &&
        (data.collections.length ? (
          <ul className={s.colls}>
            {data.collections.map((c) => (
              <li key={c.address}>
                <Link href={`/collection/${c.address}`} className={s.collName}>
                  {c.name ?? "Untitled collection"}
                </Link>
                <span className={s.muted}>{c.supply} minted</span>
                {c.inDrop ? (
                  <Link href={`/drop/${c.address}`} className={s.small}>
                    Go to the drop
                  </Link>
                ) : (
                  <Link href={`/studio/mint?c=${c.address}`} className={s.small}>
                    Mint more
                  </Link>
                )}
                <Link href={`/studio/settings?c=${c.address}`} className={s.small}>
                  Settings
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <Empty text="You haven't created a collection yet." href="/studio/collection" cta="Create a collection" />
        ))}
    </section>
  );
}

function Empty({ text, href, onClick, cta }: { text: string; href?: string; onClick?: () => void; cta: string }) {
  return (
    <div className={s.empty}>
      <p>{text}</p>
      {href ? <Link href={href}>{cta} →</Link> : <button onClick={onClick}>{cta} →</button>}
    </div>
  );
}
