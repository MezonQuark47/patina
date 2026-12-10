"use client";

import { useMemo, useState } from "react";

import { fromRaw } from "@/chain/amount";
import type { Currency } from "@/chain/network";
import type { CollectionItem } from "@/chain/server";
import { pieceName } from "@/components/piece/PieceCard";
import { cart, CART_LIMIT, useCart } from "@/wallet/cart";
import { useSession } from "@/wallet/useSession";
import s from "./Sweep.module.css";

/** Picks the cheapest pieces in one currency and drops them into the cart together. */
export function Sweep({ items }: { items: CollectionItem[] }) {
  const { address } = useSession();
  const { items: inCart } = useCart();

  const shelves = useMemo(() => {
    const by: Record<Currency, CollectionItem[]> = { THRU: [], THRUSD: [] };
    for (const i of items) if (i.listing && i.listing.seller !== address) by[i.listing.currency].push(i);
    for (const list of Object.values(by)) {
      list.sort((a, b) => {
        const d = BigInt(a.listing!.price) - BigInt(b.listing!.price);
        return d < 0n ? -1 : d > 0n ? 1 : 0;
      });
    }
    return by;
  }, [items, address]);

  const options = (["THRUSD", "THRU"] as const).filter((c) => shelves[c].length);
  const [picked, setPicked] = useState<Currency | null>(null);
  const currency = picked && shelves[picked].length ? picked : options[0];
  const shelf = currency ? shelves[currency] : [];
  const room = CART_LIMIT - inCart.filter((i) => !shelf.some((p) => p.address === i.nft)).length;
  const max = Math.max(0, Math.min(shelf.length, room));
  const [wanted, setWanted] = useState(1);
  const count = Math.min(wanted, max);

  if (!currency || !shelf.length) return null;

  const lot = shelf.slice(0, count);
  const total = lot.reduce((sum, i) => sum + BigInt(i.listing!.price), 0n);
  const ceiling = lot.length ? BigInt(lot[lot.length - 1].listing!.price) : 0n;

  const add = () => {
    cart.add(
      lot.map((i) => ({
        nft: i.address,
        mint: i.mint,
        name: pieceName(i),
        collection: i.meta.collection,
        image: i.meta.image,
        media: i.meta.media ?? null,
        plate: i.meta.plate,
        price: i.listing!.price,
        currency,
        seller: i.listing!.seller,
      })),
    );
    cart.show(true);
  };

  return (
    <div className={s.sweep}>
      <span className={s.k}>Sweep</span>
      {options.length > 1 && (
        <div className={s.segment} role="radiogroup" aria-label="Currency">
          {options.map((c) => (
            <button key={c} role="radio" aria-checked={currency === c} onClick={() => setPicked(c)}>
              {c}
            </button>
          ))}
        </div>
      )}
      <label className={s.range}>
        <span className={s.count}>{count}</span>
        <input
          type="range"
          min={1}
          max={Math.max(1, max)}
          value={Math.max(1, count)}
          onChange={(e) => setWanted(Number(e.target.value))}
          disabled={max < 2}
          aria-label="How many items"
          style={{ "--fill": `${max > 1 ? ((count - 1) / (max - 1)) * 100 : 100}%` } as React.CSSProperties}
        />
        <span className={s.of}>of {shelf.length} listed</span>
      </label>
      <span className={s.sum}>
        {fromRaw(total, currency)} <small>{currency}</small>
        {count > 1 && <em>up to {fromRaw(ceiling, currency)} each</em>}
      </span>
      <button className={s.add} onClick={add} disabled={!count}>
        {max ? `Add ${count} to cart` : "Cart is full"}
      </button>
    </div>
  );
}
