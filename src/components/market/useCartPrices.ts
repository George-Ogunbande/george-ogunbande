"use client";
import { useEffect, useState } from "react";
import { priceCart } from "@/app/checkout/actions";
import type { CartType, PricedItem } from "@/lib/data/checkout";
import { cartKey, useCart } from "@/lib/cart";

// The cart with fresh prices from the server. `items` is null until the first check comes back.
export function useCartPrices() {
  const cart = useCart();
  // Copies are part of the signature so a change of quantity is priced again.
  const signature = cart.items.map((i) => `${cartKey(i)}:${i.qty ?? 1}`).join(",");
  const [priced, setPriced] = useState<{ for: string; items: PricedItem[] } | null>(null);

  useEffect(() => {
    let live = true;
    const refs = signature
      ? signature.split(",").map((k) => {
          const [type, id, qty] = k.split(":");
          return { type: type as CartType, id, qty: Number(qty) || 1 };
        })
      : [];
    priceCart(refs).then((items) => live && setPriced({ for: signature, items }));
    return () => {
      live = false;
    };
  }, [signature]);

  const fresh = priced && priced.for === signature ? priced.items : null;
  const ok = fresh?.filter((i) => !i.problem) ?? [];
  return { cart, items: fresh, total: ok.reduce((n, i) => n + i.priceMinor, 0), currency: ok[0]?.currency ?? "CAD", blocked: fresh?.filter((i) => i.problem) ?? [], needsShipping: ok.some((i) => i.type === "print" || i.type === "signed") };
}
