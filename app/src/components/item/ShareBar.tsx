"use client";

import { useState } from "react";

import { useWatchlist } from "@/wallet/useWatchlist";
import s from "./ShareBar.module.css";

export function ShareBar({ address, name }: { address: string; name: string }) {
  const { has, toggle } = useWatchlist();
  const [copied, setCopied] = useState(false);
  const watching = has(address);

  const copy = async () => {
    await navigator.clipboard?.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const tweet = () => {
    const text = encodeURIComponent(`${name}, on Patina`);
    const url = encodeURIComponent(window.location.href);
    window.open(`https://x.com/intent/post?text=${text}&url=${url}`, "_blank", "noopener,noreferrer,width=560,height=520");
  };

  return (
    <div className={s.bar}>
      <button className={s.btn} data-on={watching} onClick={() => toggle(address)} aria-pressed={watching}>
        <svg viewBox="0 0 16 16" aria-hidden>
          <path d="M8 1.6l1.9 4 4.4.5-3.3 3 .9 4.3L8 11.2l-3.9 2.2.9-4.3-3.3-3 4.4-.5z" />
        </svg>
        {watching ? "Watching" : "Watch"}
      </button>
      <button className={s.btn} onClick={copy}>
        {copied ? "Link copied" : "Copy link"}
      </button>
      <button className={s.btn} onClick={tweet}>
        Share on X
      </button>
    </div>
  );
}
