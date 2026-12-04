"use client";
import Link from "next/link";
import { ShoppingCart } from "lucide-react";
import { useCart } from "@/lib/cart";
import { useShop } from "@/lib/shop-paths";

// Header cart icon with the number of items. Hidden while the cart is empty unless `always` is set.
export function CartButton({ always = false, inApp = false }: { always?: boolean; inApp?: boolean }) {
  const { count } = useCart();
  const shop = useShop(inApp);
  if (!count && !always) return null;
  return (
    <Link href={shop.cart} className="et-icon-btn et-cart-btn" aria-label={count ? `Cart, ${count} ${count === 1 ? "item" : "items"}` : "Cart"} data-tip="Cart">
      <ShoppingCart size={17} />
      {count > 0 && <span className="et-cart-count">{count}</span>}
    </Link>
  );
}
