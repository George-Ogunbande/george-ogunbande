"use client";
import { createContext, useContext } from "react";

// Cart, checkout and product links stay inside the signed-in area when the buyer is already there, and use the
// public pages otherwise. The signed-in shell turns `inApp` on for everything it renders. This is a context, not
// a look at the address, so public pages stay fully prerenderable.
const ShopContext = createContext(false);
export const ShopProvider = ShopContext.Provider;

export function useShop() {
  const inApp = useContext(ShopContext);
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
