import "server-only";
import { activeAccess } from "@/lib/access";
import { renewAccess } from "@/lib/data/access";
import { randomUUID } from "node:crypto";
import { after } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { recordRedemption } from "./coupons";
import { rewardReferrer } from "./referrals";
import { emailGuestAccess, emailOrderReceipt } from "@/lib/email/notify";
import { queueFor } from "@/lib/brevo/record";
import { plan } from "@/lib/brevo/routing";
import { accountForGuest, maskEmail } from "./guest";
import { createCheckout, type VerifiedTransaction } from "@/lib/payments";
import { siteUrl } from "@/lib/email/site";

// Cart checkout. The buyer's courses and books become one order with one Stripe payment; each item is also a row
// in payments. A printed book adds a delivery fee and a delivery address to the order. Nothing is granted until Stripe itself confirms the charge (callback or
// webhook, whichever comes first) and the amount and currency match the order.

// "ebook" and "print" are the two editions of a book; for both, `id` is the book's id.
export type CartType = "course" | "ebook" | "print" | "signed";
// Paperback and signed paperback are both physical copies: they need delivery and share the printed stock.
export const isPhysical = (t: string) => t === "print" || t === "signed";
export type CartRef = { type: CartType; id: string; qty?: number };
export type PricedItem = {
  type: CartType;
  id: string;
  slug: string;
  title: string;
  kind: string;
  // Copies (always 1 except for printed books) and the price of one. `priceMinor` is for all of them.
  qty: number;
  unitMinor: number;
  priceMinor: number;
  currency: string;
  coverUrl: string | null;
  href: string;
  // Why it can't be bought right now, if it can't.
  problem: "unavailable" | "free" | "owned" | "soldout" | null;
};

const SMBB_SLUG = "small-money-big-brand";
const TYPES: CartType[] = ["course", "ebook", "print", "signed"];
export const MAX_COPIES = 10;
// Item names for emails and the payment page, with the edition after a book's title.
export const itemLabel = (i: Pick<PricedItem, "type" | "title" | "qty">) =>
  i.type === "ebook" ? `${i.title} (e-book)` : i.type === "print" ? `${i.title} (paperback${i.qty > 1 ? ` x ${i.qty}` : ""})` : i.type === "signed" ? `${i.title} (signed paperback${i.qty > 1 ? ` x ${i.qty}` : ""})` : i.title;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const MAX_CART = 20;

// Current price and availability for each cart item, read fresh from the database (the browser's copy of the cart
// is only a list of ids). `ownerId` marks items that account already has.
export async function priceItems(refs: CartRef[], ownerId: string | null): Promise<PricedItem[]> {
  const seen = new Set<string>();
  const clean = refs
    .filter((r) => r && TYPES.includes(r.type) && UUID.test(r.id))
    .filter((r) => !seen.has(`${r.type}:${r.id}`) && !!seen.add(`${r.type}:${r.id}`))
    .slice(0, MAX_CART);
  const courseIds = clean.filter((r) => r.type === "course").map((r) => r.id);
  const bookIds = [...new Set(clean.filter((r) => r.type !== "course").map((r) => r.id))];
  const db = createAdminClient();
  const none = Promise.resolve({ data: [] });
  const [{ data: courses }, { data: enrolled }, { data: books }, { data: bought }] = await Promise.all([
    courseIds.length ? db.from("courses").select("id, slug, title, price_minor, currency, status, cover_url").in("id", courseIds) : none,
    ownerId && courseIds.length ? db.from("enrollments").select("course_id").eq("user_id", ownerId).in("course_id", courseIds).or(activeAccess()) : none,
    bookIds.length
      ? db.from("books").select("id, slug, title, status, cover_url, currency, digital_enabled, digital_price_minor, file_key, print_enabled, print_price_minor, signed_enabled, signed_price_minor, stock").in("id", bookIds)
      : none,
    ownerId && bookIds.length ? db.from("payments").select("book_id").eq("user_id", ownerId).eq("status", "success").eq("book_format", "digital").in("book_id", bookIds) : none,
  ]);
  const owned = new Set((enrolled ?? []).map((e) => e.course_id));
  const ownedBooks = new Set((bought ?? []).map((b) => b.book_id));
  return clean.map((r): PricedItem => {
    if (r.type === "course") {
      const c = (courses ?? []).find((x) => x.id === r.id);
      if (!c) return { type: r.type, id: r.id, slug: "", title: "This course is no longer available", kind: "course", qty: 1, unitMinor: 0, priceMinor: 0, currency: "CAD", coverUrl: null, href: "/courses", problem: "unavailable" };
      return {
        type: r.type,
        id: r.id,
        slug: c.slug,
        title: c.title,
        kind: "course",
        qty: 1,
        unitMinor: c.price_minor,
        priceMinor: c.price_minor,
        currency: c.currency,
        coverUrl: c.cover_url,
        href: `/courses/${c.slug}`,
        problem: c.status !== "published" ? "unavailable" : c.price_minor <= 0 ? "free" : owned.has(r.id) ? "owned" : null,
      };
    }
    const b = (books ?? []).find((x) => x.id === r.id);
    if (!b) return { type: r.type, id: r.id, slug: "", title: "This book is no longer available", kind: r.type, qty: 1, unitMinor: 0, priceMinor: 0, currency: "CAD", coverUrl: null, href: "/books", problem: "unavailable" };
    const print = isPhysical(r.type);
    const qty = print ? Math.min(MAX_COPIES, Math.max(1, Math.floor(Number(r.qty) || 1))) : 1;
    const unit = r.type === "signed" ? b.signed_price_minor : print ? b.print_price_minor : b.digital_price_minor;
    const onSale = b.status === "published" && (r.type === "signed" ? b.signed_enabled : print ? b.print_enabled : b.digital_enabled && !!b.file_key);
    return {
      type: r.type,
      id: r.id,
      slug: b.slug,
      title: b.title,
      kind: r.type,
      qty,
      unitMinor: unit,
      priceMinor: unit * qty,
      currency: b.currency,
      coverUrl: b.cover_url,
      href: `/books/${b.slug}`,
      problem: !onSale || unit <= 0 ? "unavailable" : print ? (b.stock !== null && b.stock < qty ? "soldout" : null) : ownedBooks.has(r.id) ? "owned" : null,
    };
  });
}

export type Billing = { firstName: string; lastName: string; email: string; phone: string; country: string; state: string };
// Where printed books go, and what delivery costs. Only orders with a printed book have one. `method` pickup means
// free pickup or drop-off in Edmonton.
export type Shipping = { feeMinor: number; address: string; city: string; postcode: string; method?: "ship" | "pickup" };

// Records a pending order and one pending payment row per item. Items must already be checked (no `problem`).
// `coupon` takes its per-item discounts off first (each item is recorded at what the buyer pays for it).
export async function createOrder(
  userId: string | null,
  billing: Billing,
  items: PricedItem[],
  { coupon = null, shipping = null }: { coupon?: { id: string; discounts: number[] } | null; shipping?: Shipping | null } = {},
) {
  const db = createAdminClient();
  const reference = `SC${randomUUID().replace(/-/g, "").slice(0, 20).toUpperCase()}`;
  const discounts = items.map((_, i) => coupon?.discounts[i] ?? 0);
  const paid = items.map((item, i) => ({ ...item, priceMinor: item.priceMinor - discounts[i] }));
  const discountMinor = discounts.reduce((n, d) => n + d, 0);
  // The delivery fee is on the order only: coupons never touch it and it isn't a payments row.
  const total = paid.reduce((n, i) => n + i.priceMinor, 0) + (shipping?.feeMinor ?? 0);
  const { data: order, error } = await db
    .from("orders")
    .insert({
      reference,
      user_id: userId,
      email: billing.email,
      first_name: billing.firstName,
      last_name: billing.lastName,
      phone: billing.phone || null,
      country: billing.country || null,
      state: billing.state || null,
      total_minor: total,
      currency: items[0]?.currency ?? "CAD",
      coupon_id: coupon && discountMinor > 0 ? coupon.id : null,
      discount_minor: discountMinor,
      ...(shipping
        ? { shipping_minor: shipping.feeMinor, shipping_address: shipping.address, shipping_city: shipping.city, shipping_postcode: shipping.postcode || null, fulfillment: "unfulfilled", delivery_method: shipping.method ?? "ship" }
        : {}),
    })
    .select("id, reference, total_minor, currency")
    .single();
  if (error || !order) return null;
  const { error: itemsError } = await db.from("payments").insert(
    paid.map((item, i) => ({
      order_id: order.id,
      user_id: userId,
      course_id: item.type === "course" ? item.id : null,
      book_id: item.type === "course" ? null : item.id,
      book_format: item.type === "course" ? null : item.type === "print" ? "print" : item.type === "signed" ? "signed" : "digital",
      quantity: item.qty,
      amount_minor: item.priceMinor,
      discount_minor: discounts[i],
      currency: item.currency,
      provider: "stripe",
      reference: `${reference}-${i + 1}`,
      status: "pending" as const,
    })),
  );
  if (itemsError) {
    await db.from("orders").delete().eq("id", order.id);
    return null;
  }
  return order;
}

// Marks a verified Stripe charge as paid and grants every item. Safe to call more than once: only the call that
// flips the order from pending (or failed) to success does anything.
// Where a buyer lands once paid: signed-in buyers stay inside their account, guests get the page that points them to their email.
const doneUrl = (order: OrderRow) => (order.user_id ? `/library/checkout/complete?order=${order.reference}` : `/checkout/complete?order=${order.reference}&email=${encodeURIComponent(maskEmail(order.email))}`);

export async function fulfillOrder(tx: VerifiedTransaction): Promise<{ ok: boolean; destination?: string; reason?: string }> {
  const db = createAdminClient();
  const { data: order } = await db
    .from("orders")
    .select(ORDER_COLUMNS)
    .eq("reference", tx.reference)
    .maybeSingle();
  if (!order) return { ok: false, reason: "unknown reference" };
  // Guests aren't signed in when they come back from Stripe, so the page tells them which inbox to check.
  const destination = doneUrl(order);
  if (order.status === "success") return { ok: true, destination };
  if (tx.status !== "success") {
    // Only a definite failure closes it. "abandoned" or "ongoing" may still turn into a payment.
    if (tx.status === "failed") {
      await db.from("orders").update({ status: "failed" }).eq("id", order.id).eq("status", "pending");
      await db.from("payments").update({ status: "failed" }).eq("order_id", order.id).eq("status", "pending");
    }
    return { ok: false, reason: tx.status };
  }
  if (tx.amount !== order.total_minor || tx.currency !== order.currency) {
    const note = `Amount mismatch: paid ${tx.amount} ${tx.currency}`;
    await db.from("orders").update({ status: "failed", note }).eq("id", order.id).eq("status", "pending");
    await db.from("payments").update({ status: "failed", note }).eq("order_id", order.id).eq("status", "pending");
    return { ok: false, reason: "amount mismatch" };
  }
  return completeOrder(order, tx.paid_at ?? new Date().toISOString(), destination);
}

const ORDER_COLUMNS = "id, reference, user_id, email, first_name, last_name, total_minor, currency, status, coupon_id, discount_minor";
type OrderRow = { id: string; reference: string; user_id: string | null; email: string; first_name: string; last_name: string; status: string; total_minor: number; currency: string; coupon_id: string | null; discount_minor: number };

// Orders with nothing left to charge (a coupon covers it all): nothing goes to Stripe, the order
// completes straight away. Guests can get here with a 100% coupon; their account is made in completeOrder.
export async function completeFreeOrder(orderId: string) {
  const db = createAdminClient();
  const { data: order } = await db.from("orders").select(ORDER_COLUMNS).eq("id", orderId).maybeSingle();
  if (!order || order.total_minor !== 0) return { ok: false as const };
  return completeOrder(order, new Date().toISOString(), doneUrl(order));
}

// Writes a note on a paid order that needs a person to finish it. The dashboard counts these ("Paid, but ...").
async function flagOrder(orderId: string, what: string) {
  console.error(`order ${orderId}: ${what}`);
  await createAdminClient().from("orders").update({ note: `Paid, but ${what}. Check this order and grant access by hand.` }).eq("id", orderId);
}

// Marks the order paid, enrolls the buyer in every course and takes printed books out of stock. E-books need
// nothing more: a paid payments row is what unlocks the download. Only the call that flips the order
// from pending (or failed) to success does anything.
async function completeOrder(order: OrderRow, paidAt: string, destination: string): Promise<{ ok: boolean; destination?: string; reason?: string }> {
  const db = createAdminClient();
  const { data: flipped } = await db
    .from("orders")
    .update({ status: "success", paid_at: paidAt })
    .eq("id", order.id)
    // A retry on Stripe's page can succeed after an earlier attempt was recorded as failed.
    .in("status", ["pending", "failed"])
    .select("id")
    .maybeSingle();
  if (!flipped) return { ok: true, destination };

  // Guests: find or create their account now that the money is confirmed.
  let userId = order.user_id;
  let tempPassword: string | null = null;
  if (!userId) {
    const account = await accountForGuest(order.email, `${order.first_name} ${order.last_name}`.trim());
    if (!account) {
      await db.from("orders").update({ note: "Paid, but the buyer's account could not be created. Grant access by hand." }).eq("id", order.id);
      return { ok: true, destination };
    }
    userId = account.userId;
    tempPassword = account.password;
    await db.from("orders").update({ user_id: userId }).eq("id", order.id);
  }

  if (order.coupon_id) await recordRedemption({ ...order, user_id: userId });
  await rewardReferrer(userId, order.total_minor);

  // The order is already marked paid, so a failure from here on would leave a buyer who has paid with nothing. Each
  // step is checked, and a failure is written on the order (shown on the dashboard) so access can be granted by hand.
  const { data: items, error: itemsError } = await db
    .from("payments")
    .update({ status: "success", paid_at: paidAt, user_id: userId })
    .eq("order_id", order.id)
    .select("id, course_id, book_id, book_format, quantity");
  if (itemsError) {
    await flagOrder(order.id, "the item payments could not be recorded");
    return { ok: true, destination };
  }
  const stock = await Promise.all((items ?? []).filter((i) => i.book_id && (i.book_format === "print" || i.book_format === "signed")).map((i) => db.rpc("take_book_stock", { p_book: i.book_id!, p_qty: i.quantity })));
  if (stock.some((r) => r.error)) await flagOrder(order.id, "stock could not be reduced for a printed book");
  const courseIds = (items ?? []).flatMap((i) => (i.course_id ? [i.course_id] : []));
  if (courseIds.length) {
    const { error: enrollError } = await db.from("enrollments").upsert(courseIds.map((course_id) => ({ user_id: userId, course_id })), { onConflict: "user_id,course_id", ignoreDuplicates: true });
    if (enrollError) await flagOrder(order.id, "course access could not be granted");
    else await renewAccess(userId, courseIds);
  }
  after(() => emailOrderReceipt(order.id));
  // A verified Small Money Big Brand purchase ends the chapter notes. It gives no permission to email the buyer.
  const bookIds = (items ?? []).flatMap((i) => (i.book_id ? [i.book_id] : []));
  if (bookIds.length) {
    const { data: smbb } = await db.from("books").select("id").in("id", bookIds).eq("slug", SMBB_SLUG).limit(1);
    if (smbb?.length) await queueFor(order.email, plan.bookPurchased(order.reference), order.first_name);
  }
  // New accounts get their login details; buyers who already had an account just sign in as usual.
  if (tempPassword) {
    const password = tempPassword;
    after(() => emailGuestAccess(order.id, password));
  }
  return { ok: true, destination };
}

// Opens Stripe Checkout for an order. Cancelling there brings the buyer back through /checkout/cancelled, which
// sends the first reminder straight away.
export async function checkoutUrl(order: { id: string; reference: string; total_minor: number; currency: string }, billing: Billing, titles: string[]) {
  const site = siteUrl();
  return createCheckout({
    email: billing.email,
    amountMinor: order.total_minor,
    currency: order.currency,
    reference: order.reference,
    returnPath: "/api/payments/callback",
    cancelUrl: `${site}/checkout/cancelled?order=${order.reference}`,
    description: titles.join(", ") || `Order ${order.reference}`,
    metadata: { order_id: order.id, name: `${billing.firstName} ${billing.lastName}`.trim().slice(0, 200), phone: (billing.phone ?? "").slice(0, 40) },
  });
}
