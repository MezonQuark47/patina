"use client";

import { cart, useCart, CART_LIMIT, type CartItem } from "@/wallet/cart";
import { useSession } from "@/wallet/useSession";
import s from "./AddToCart.module.css";

export function AddToCart({ item, variant = "wide" }: { item: CartItem; variant?: "wide" | "icon" }) {
  const { address } = useSession();
  const { items } = useCart();
  if (address && address === item.seller) return null;

  const inCart = items.some((i) => i.nft === item.nft);
  const full = !inCart && items.length >= CART_LIMIT;

  const onClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (inCart) cart.remove([item.nft]);
    else cart.add([item]);
  };

  if (variant === "icon") {
    return (
      <button
        className={s.icon}
        data-on={inCart || undefined}
        onClick={onClick}
        disabled={full}
        aria-pressed={inCart}
        aria-label={inCart ? `Remove ${item.name} from cart` : `Add ${item.name} to cart`}
        title={full ? `Your cart holds up to ${CART_LIMIT} items` : inCart ? "Remove from cart" : "Add to cart"}
      >
        <svg viewBox="0 0 20 20" width="17" height="17" aria-hidden>
          <path d="M3 4h2l1.6 8.2a1.4 1.4 0 0 0 1.4 1.1h6.4a1.4 1.4 0 0 0 1.4-1.1L17 7H6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round" />
          {inCart ? (
            <path d="M8.5 9.6l1.8 1.8 3.4-3.6" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          ) : (
            <path d="M11 6.8v4.4M8.8 9h4.4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          )}
        </svg>
      </button>
    );
  }

  return (
    <div className={s.wide}>
      <button onClick={onClick} disabled={full} aria-pressed={inCart}>
        {inCart ? "Remove from cart" : full ? `Cart is full (${CART_LIMIT})` : "Add to cart"}
      </button>
      {inCart && (
        <button className={s.view} onClick={() => cart.show(true)}>
          View cart · {items.length}
        </button>
      )}
    </div>
  );
}
