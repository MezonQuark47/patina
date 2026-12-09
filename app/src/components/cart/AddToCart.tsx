"use client";

import { cart, useCart, CART_LIMIT, type CartItem } from "@/wallet/cart";
import { useSession } from "@/wallet/useSession";
import s from "./AddToCart.module.css";

export function AddToCart({ item, variant = "wide" }: { item: CartItem; variant?: "wide" | "chip" }) {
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

  if (variant === "chip") {
    return (
      <button
        className={s.chip}
        data-cart-chip
        data-on={inCart || undefined}
        onClick={onClick}
        disabled={full}
        aria-pressed={inCart}
        aria-label={inCart ? `Remove ${item.name} from the cart` : `Add ${item.name} to the cart`}
        title={full ? `The cart holds ${CART_LIMIT} pieces` : undefined}
      >
        <span className={s.glyph} aria-hidden />
        {inCart ? "In cart" : "Add"}
      </button>
    );
  }

  return (
    <div className={s.wide}>
      <button onClick={onClick} disabled={full} aria-pressed={inCart}>
        {inCart ? "Take out of the cart" : full ? `Cart is full (${CART_LIMIT})` : "Add to cart"}
      </button>
      {inCart && (
        <button className={s.view} onClick={() => cart.show(true)}>
          View cart · {items.length}
        </button>
      )}
    </div>
  );
}
