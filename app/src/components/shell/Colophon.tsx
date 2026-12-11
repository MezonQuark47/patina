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
];

function MailIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="5" width="18" height="14" rx="2.5" stroke="currentColor" strokeWidth="1.6" />
      <path d="m4 7 8 6 8-6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function XLogo() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden>
      <path
        fill="currentColor"
        d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.45-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z"
      />
    </svg>
  );
}

export function Colophon() {
  return (
    <footer className={s.foot}>
      <div className={s.top}>
        <div className={s.about}>
          <Link href="/" className={s.brand}>
            <Mark size={40} />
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
          <p className={s.k}>Network</p>
          <a href={explorer.address(PROGRAM.market)} target="_blank" rel="noreferrer">
            Market program <span className={s.mono}>{short(PROGRAM.market, 5, 4)}</span>
          </a>
          <a href="https://thru.org" target="_blank" rel="noreferrer">
            About Thru
          </a>
        </div>
        <div className={s.col}>
          <p className={s.k}>Support</p>
          <div className={s.socials}>
            <a href={mailto("Patina", "")} className={s.social} aria-label={`Email ${CONTACT.email}`} title={CONTACT.email}>
              <MailIcon />
            </a>
            <a href={CONTACT.xUrl} target="_blank" rel="noreferrer" className={s.social} aria-label={`@${CONTACT.x} on X`} title={`@${CONTACT.x} on X`}>
              <XLogo />
            </a>
          </div>
          <a href={mailto("Report a problem on Patina", "What happened, and where:\n")}>Report a problem</a>
        </div>
      </div>
      <div className={s.base}>
        <span>Running on Thru betanet. Test tokens have no real-world value.</span>
        <span>© {new Date().getFullYear()} Patina</span>
      </div>
    </footer>
  );
}
