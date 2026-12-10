"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useWallet } from "@thru/wallet/react";

import { fromRaw } from "@/chain/amount";
import { explorer } from "@/chain/network";
import { PieceCard } from "@/components/piece/PieceCard";
import { short } from "@/lib/format";
import { useLive } from "@/live/LiveProvider";
import { stakesOf, touches } from "@/live/notices";
import { useHoldings } from "@/wallet/useHoldings";
import { useBalances, useSession } from "@/wallet/useSession";
import { useWatchlist } from "@/wallet/useWatchlist";
import { HeldShelf, ListedShelf } from "./Bulk";
import { HeldFunds } from "./HeldFunds";
import { OffersTab } from "./OffersTab";
import { Watching } from "./Watching";
import s from "./Vault.module.css";

type Tab = "held" | "listed" | "auctions" | "offers" | "collections" | "watching";

export function Vault({ usdMint }: { usdMint: string | null }) {
  const { address, signIn } = useSession();
  const { deposits } = useWallet();
  const [refresh, setRefresh] = useState(0);
  const balances = useBalances(usdMint, refresh);
  const { data, loading, error, reload } = useHoldings(address);
  const [tab, setTab] = useState<Tab>("held");

  // Links like /vault#offers open straight onto that tab.
  useEffect(() => {
    const pick = () => {
      const hash = window.location.hash.slice(1);
      if (["held", "listed", "auctions", "offers", "collections", "watching"].includes(hash)) setTab(hash as Tab);
    };
    pick();
    window.addEventListener("hashchange", pick);
    return () => window.removeEventListener("hashchange", pick);
  }, []);
  const [funding, setFunding] = useState<string | null>(null);
  const { list: watched } = useWatchlist();
  const catchUp = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (catchUp.current) clearTimeout(catchUp.current);
    },
    [],
  );

  // Someone buying, bidding on or making an offer for one of these pieces reshuffles the tabs.
  useLive((row) => {
    if (!address || !touches(row, address, stakesOf(address, data))) return;
    if (catchUp.current) clearTimeout(catchUp.current);
    catchUp.current = setTimeout(() => {
      reload();
      setRefresh((n) => n + 1);
    }, 1_200);
  });

  if (!address) {
    return (
      <section className={s.gate}>
        <p>Connect your wallet to see your NFTs, listings, offers and balances.</p>
        <button onClick={() => signIn().catch(() => undefined)}>Connect wallet</button>
      </section>
    );
  }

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

  const counts = {
    held: data?.held.length ?? 0,
    listed: data?.listed.length ?? 0,
    auctions: data?.auctions.length ?? 0,
    offers: (data?.offersMade.length ?? 0) + (data?.offersReceived.length ?? 0),
    collections: data?.collections.length ?? 0,
    watching: watched.length,
  };

  return (
    <section className={s.vault}>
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
          <span className={s.links}>
            <Link className={s.small} href={`/u/${address}`}>
              View profile
            </Link>
            <button
              className={s.small}
              onClick={() => {
                setRefresh((n) => n + 1);
                reload();
              }}
            >
              Refresh
            </button>
          </span>
        </div>
      </div>
      {funding && <p className={s.notice}>{funding}</p>}
      <HeldFunds refresh={refresh} />

      <div className={s.tabs} role="tablist">
        {(
          [
            ["held", "Collected"],
            ["listed", "Listings"],
            ["auctions", "Auctions"],
            ["offers", "Offers"],
            ["collections", "Created"],
            ["watching", "Watchlist"],
          ] as const
        ).map(([key, label]) => (
          <button key={key} role="tab" aria-selected={tab === key} onClick={() => setTab(key)}>
            {label} <sup>{counts[key]}</sup>
          </button>
        ))}
      </div>

      {tab === "watching" && <Watching />}

      {data && tab === "offers" && <OffersTab made={data.offersMade} received={data.offersReceived} />}

      {error && <p className={s.notice}>{error}</p>}
      {loading && !data && <p className={s.muted}>Loading your items from Thru…</p>}

      {data &&
        tab === "held" &&
        (data.held.length ? (
          <HeldShelf pieces={data.held} usdMint={usdMint} onChanged={reload} />
        ) : (
          <Empty text="You don't own any NFTs yet." href="/market" cta="Explore NFTs" />
        ))}

      {data &&
        tab === "listed" &&
        (data.listed.length ? (
          <ListedShelf listings={data.listed} onChanged={reload} />
        ) : (
          <Empty text="You have no active listings." href="/studio" cta="Create and list an NFT" />
        ))}

      {data &&
        tab === "auctions" &&
        (data.auctions.length ? (
          <div className={s.grid}>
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
                <span className={s.collName}>{c.name ?? "Untitled collection"}</span>
                <span className={s.muted}>{c.supply} cast</span>
                <Link href={`/collection/${c.address}`} className={s.small}>
                  {short(c.address)} →
                </Link>
                <Link href="/studio" className={s.small}>
                  Mint more
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <Empty text="You haven't created a collection yet." href="/studio" cta="Create a collection" />
        ))}
    </section>
  );
}

function Empty({ text, href, cta }: { text: string; href: string; cta: string }) {
  return (
    <div className={s.empty}>
      <p>{text}</p>
      <Link href={href}>{cta} →</Link>
    </div>
  );
}
