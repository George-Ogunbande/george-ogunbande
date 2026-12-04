"use client";
import { usePathname } from "next/navigation";

// Cart, checkout and product links stay inside the signed-in area when the buyer is already there,
// and use the public pages otherwise.
export function useShop(force = false) {
  const inApp = force || (usePathname() ?? "").startsWith("/library");
  return {
    inApp,
    cart: inApp ? "/library/cart" : "/cart",
    checkout: inApp ? "/library/checkout" : "/checkout",
    books: inApp ? "/library/browse" : "/books",
    courses: inApp ? "/library/browse" : "/courses",
    // Where a cart line opens: its page in the same area as the cart.
    item: (i: { type: string; id: string; slug?: string; href: string }) => {
      if (!inApp) return i.href;
      if (i.type === "course") return `/library/browse/${i.id}`;
      if (i.href.startsWith("/books/")) return `/library/browse/books/${i.href.slice("/books/".length)}`;
      return "/library/browse";
    },
  };
}
