"use client";
import Link from "next/link";
import { ArrowRight, BookOpen, BookText, FileText, Layers, LayoutTemplate, Lock, Minus, Package, Plus, ShoppingCart, Trash2 } from "lucide-react";
import { cartKey } from "@/lib/cart";
import { useShop } from "@/lib/shop-paths";
import { formatPrice } from "@/lib/format";
import { useCartPrices } from "@/components/market/useCartPrices";
import type { PricedItem } from "@/lib/data/checkout";

const ICONS: Record<string, typeof BookOpen> = { course: BookOpen, template: LayoutTemplate, ebook: FileText, print: BookText, resource_pack: Package, bundle: Layers };
const LABELS: Record<string, string> = { course: "Course", template: "Template", ebook: "E-book", print: "Paperback", signed: "Signed paperback", resource_pack: "Resource pack", bundle: "Bundle" };
const PROBLEMS: Record<NonNullable<PricedItem["problem"]>, string> = {
  owned: "You already have this. Remove it to continue.",
  unavailable: "No longer available. Remove it to continue.",
  free: "This is free now, so get it from its page instead.",
  soldout: "We don't have that many printed copies left. Lower the number or remove it.",
};

export function CartView() {
  const { cart, items, total, currency, blocked, needsShipping } = useCartPrices();
  const shop = useShop();

  if (!cart.count)
    return (
      <section className="et-card et-cart-empty">
        <span className="et-cta-icon">
          <ShoppingCart size={24} />
        </span>
        <h2>Your cart is empty</h2>
        <p>Find a book or course you like and add it here.</p>
        <div className="et-home-ctas">
          <Link href={shop.books} className="et-btn et-btn-primary">
            Browse books
          </Link>
          <Link href={shop.courses} className="et-btn et-btn-ghost">
            Browse courses
          </Link>
        </div>
      </section>
    );

  return (
    <div className="et-shop">
      <section className="et-card et-cart-list">
        <div className="et-card-head">
          <h2>
            {cart.count} {cart.count === 1 ? "item" : "items"} in your cart
          </h2>
        </div>
        <ul>
          {(items ?? cart.items.map((i): PricedItem => ({ ...i, qty: i.qty ?? 1, unitMinor: i.priceMinor, priceMinor: i.priceMinor * (i.qty ?? 1), href: "#", problem: null }))).map((i) => {
            const Icon = ICONS[i.kind] ?? BookOpen;
            return (
              <li key={cartKey(i)} className={i.problem ? "has-problem" : undefined}>
                <Link href={shop.item(i)} className={`et-cart-thumb${i.kind === "ebook" || i.kind === "print" ? " is-book" : ""}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {i.coverUrl ? <img src={i.coverUrl} alt="" /> : <Icon size={20} />}
                </Link>
                <div className="et-cart-main">
                  <small>{LABELS[i.kind] ?? "Product"}</small>
                  <Link href={shop.item(i)}>
                    <b>{i.title}</b>
                  </Link>
                  {i.problem && <p className="et-cart-problem">{PROBLEMS[i.problem]}</p>}
                </div>
                {(i.type === "print" || i.type === "signed") && (
                  <div className="et-qty" role="group" aria-label={`Copies of ${i.title}`}>
                    <button type="button" onClick={() => cart.setQty(cartKey(i), i.qty - 1)} disabled={i.qty <= 1} aria-label="One fewer copy">
                      <Minus size={14} />
                    </button>
                    <b>{i.qty}</b>
                    <button type="button" onClick={() => cart.setQty(cartKey(i), i.qty + 1)} disabled={i.qty >= 10} aria-label="One more copy">
                      <Plus size={14} />
                    </button>
                  </div>
                )}
                <b className="et-cart-price">{items ? formatPrice(i.priceMinor, i.currency) : <span className="et-skel" style={{ display: "inline-block", width: 60, height: 16 }} />}</b>
                <button type="button" className="et-icon-btn" onClick={() => cart.remove(cartKey(i))} aria-label={`Remove ${i.title}`} data-tip="Remove">
                  <Trash2 size={16} />
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <aside className="et-card et-card-pad et-cart-summary">
        <h2>Order summary</h2>
        <dl>
          <div>
            <dt>Subtotal</dt>
            <dd>{items ? formatPrice(total, currency) : "…"}</dd>
          </div>
          {needsShipping && (
            <div>
              <dt>Delivery</dt>
              <dd>Worked out at checkout</dd>
            </div>
          )}
          <div className="is-total">
            <dt>Total</dt>
            <dd>{items ? formatPrice(total, currency) : "…"}</dd>
          </div>
        </dl>
        {blocked.length > 0 ? (
          <button type="button" className="et-btn et-btn-primary et-ud-cta" disabled>
            Remove the flagged {blocked.length === 1 ? "item" : "items"} to continue
          </button>
        ) : (
          <Link href={shop.checkout} className="et-btn et-btn-primary et-ud-cta" aria-disabled={!items}>
            Proceed to checkout <ArrowRight size={16} />
          </Link>
        )}
        <Link href={shop.books} className="et-btn et-btn-ghost et-ud-cta">
          Continue shopping
        </Link>
        <p className="et-guest-alt">
          <Lock size={12} /> Secure payment by Stripe
        </p>
      </aside>
    </div>
  );
}
