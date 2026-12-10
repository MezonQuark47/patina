"use client";

import { useSyncExternalStore } from "react";

import type { Currency } from "@/chain/network";

export type CartItem = {
  nft: string;
  mint: string;
  name: string;
  collection: string | null;
  image: string | null;
  /** The image through the site's media route; optional so carts saved before it still load. */
  media?: string | null;
  plate: string | null;
  price: string;
  currency: Currency;
  seller: string;
};

type CartState = { items: CartItem[]; open: boolean };

const KEY = "patina.cart";
export const CART_LIMIT = 20;

const listeners = new Set<() => void>();
let state: CartState | null = null;

const ADDRESS = /^ta[A-Za-z0-9_-]{44}$/;
const text = (v: unknown, max: number) => typeof v === "string" && v.length <= max;
const optional = (v: unknown, max: number) => v === null || text(v, max);

/** Whatever sits in storage is checked field by field before it is rendered or priced. */
function valid(v: unknown): v is CartItem {
  const i = v as CartItem;
  return (
    Boolean(i) &&
    typeof i === "object" &&
    ADDRESS.test(String(i.nft)) &&
    ADDRESS.test(String(i.mint)) &&
    ADDRESS.test(String(i.seller)) &&
    /^\d{1,20}$/.test(String(i.price)) &&
    (i.currency === "THRU" || i.currency === "THRUSD") &&
    text(i.name, 200) &&
    optional(i.collection, 200) &&
    optional(i.plate, 200) &&
    (i.image === null || (text(i.image, 2_000) && i.image.startsWith("https://"))) &&
    (i.media == null || (text(i.media, 2_400) && i.media.startsWith("/media?src=")))
  );
}

function read(): CartState {
  if (state) return state;
  let items: CartItem[] = [];
  try {
    const parsed = JSON.parse(localStorage.getItem(KEY) ?? "[]");
    if (Array.isArray(parsed)) items = parsed.filter(valid).slice(0, CART_LIMIT);
  } catch {}
  state = { items, open: false };
  return state;
}

function set(next: Partial<CartState>) {
  const prev = read();
  state = { ...prev, ...next };
  if (next.items) {
    try {
      localStorage.setItem(KEY, JSON.stringify(next.items));
    } catch {}
  }
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (e: StorageEvent) => {
    if (e.key !== KEY) return;
    state = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

const SERVER: CartState = { items: [], open: false };

export const cart = {
  add(items: CartItem[]) {
    const current = read().items;
    const known = new Set(current.map((i) => i.nft));
    const fresh = items.filter((i) => !known.has(i.nft));
    set({ items: [...current, ...fresh].slice(0, CART_LIMIT) });
    return Math.min(fresh.length, CART_LIMIT - current.length);
  },
  remove(nfts: string[]) {
    const gone = new Set(nfts);
    set({ items: read().items.filter((i) => !gone.has(i.nft)) });
  },
  reprice(nft: string, price: string, currency: Currency) {
    set({ items: read().items.map((i) => (i.nft === nft ? { ...i, price, currency } : i)) });
  },
  clear() {
    set({ items: [] });
  },
  show(open: boolean) {
    set({ open });
  },
};

/** The cart lives in this browser only, like the watchlist. */
export function useCart() {
  return useSyncExternalStore(subscribe, read, () => SERVER);
}
