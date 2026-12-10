import Link from "next/link";

import { explorer, PROGRAM } from "@/chain/network";
import { CONTACT, mailto } from "@/lib/contact";
import { short } from "@/lib/format";
import { Mark } from "./Masthead";
import s from "./Colophon.module.css";

const COLUMNS = [
  {
    title: "Marketplace",
    links: [
      { href: "/market", label: "Explore" },
      { href: "/collections", label: "Collections" },
      { href: "/exhibitions", label: "Exhibitions" },
      { href: "/market#auctions", label: "Live auctions" },
      { href: "/activity", label: "Activity" },
    ],
  },
  {
    title: "Create",
    links: [
      { href: "/studio/collection", label: "Create a collection" },
      { href: "/studio/mint", label: "Mint an item" },
      { href: "/verify", label: "Get verified" },
    ],
  },
  {
    title: "Account",
    links: [
      { href: "/vault", label: "My account" },
      { href: "/vault#watching", label: "Watchlist" },
      { href: "/vault#offers", label: "Offers" },
    ],
  },
];

export function Colophon({ large = false }: { large?: boolean }) {
  return (
    <footer className={s.foot} data-large={large}>
      <div className={s.top}>
        <div className={s.about}>
          <Link href="/" className={s.brand}>
            <Mark size={30} />
            <span>Patina</span>
          </Link>
          <p>
            A transparent NFT marketplace on Thru. Every listing, offer, bid and sale is an on-chain event, and every trade
            settles in a single transaction.
          </p>
        </div>
        {COLUMNS.map((col) => (
          <nav key={col.title} className={s.col}>
            <p className={s.k}>{col.title}</p>
            {col.links.map((l) => (
              <Link key={l.href} href={l.href}>
                {l.label}
              </Link>
            ))}
          </nav>
        ))}
        <div className={s.col}>
          <p className={s.k}>Support</p>
          <a href={mailto("Patina", "")}>{CONTACT.email}</a>
          <a href={CONTACT.xUrl} target="_blank" rel="noreferrer">
            @{CONTACT.x} on X
          </a>
          <a href={mailto("Report a problem on Patina", "What happened, and where:\n")}>Report a problem</a>
        </div>
        <div className={s.col}>
          <p className={s.k}>Network</p>
          <a href={explorer.address(PROGRAM.market)} target="_blank" rel="noreferrer">
            Market program <span className={s.mono}>{short(PROGRAM.market, 5, 4)}</span>
          </a>
          <a href="https://thru.org" target="_blank" rel="noreferrer">
            About Thru
          </a>
          <span className={s.mono}>Fee 2.5% · THRU / THRUSD</span>
        </div>
      </div>
      {large && (
        <p className={s.word} aria-hidden>
          Patina
        </p>
      )}
      <div className={s.base}>
        <span>Running on Thru betanet. Test tokens have no real-world value.</span>
        <span>© {new Date().getFullYear()} Patina</span>
      </div>
    </footer>
  );
}
