"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

import { CartButton, CartDrawer } from "@/components/cart/CartDrawer";
import { Bell } from "@/live/Bell";
import { WalletControl } from "./WalletControl";
import s from "./Masthead.module.css";

const NAV = [
  { href: "/market", label: "Market" },
  { href: "/activity", label: "Activity" },
  { href: "/studio", label: "Studio" },
  { href: "/vault", label: "Vault" },
];

export function Masthead() {
  const pathname = usePathname();
  const [solid, setSolid] = useState(false);

  useEffect(() => {
    const onScroll = () => setSolid(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <>
      <header className={s.bar} data-solid={solid || pathname !== "/"}>
        <Link href="/" className={s.mark} aria-label="Patina home">
          <span className={s.word}>Patina</span>
          <span className={s.net}>betanet</span>
        </Link>

        <nav className={s.nav}>
          {NAV.map((item, i) => (
            <Link key={item.href} href={item.href} className={s.link} data-active={pathname.startsWith(item.href)}>
              <span className={s.index}>0{i + 1}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className={s.end}>
          <Bell />
          <CartButton />
          <WalletControl />
        </div>
      </header>
      <CartDrawer />
    </>
  );
}
