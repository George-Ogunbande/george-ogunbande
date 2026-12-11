import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createOrder, itemLabel, checkoutUrl, priceItems, type CartRef, type Shipping } from "@/lib/data/checkout";
import { shippingFee } from "@/lib/data/books";
import { accountIdByEmail } from "@/lib/data/guest";

// "Complete your purchase" in a reminder email. Each payment needs its own reference, so this starts a fresh order with
// the same buyer and items (at today's prices, minus anything they've since got) and goes straight to payment. The
// old order is closed, and the new one carries on its reminder count so nobody gets more than 4 emails.
export async function GET(request: NextRequest) {
  const to = (path: string) => NextResponse.redirect(new URL(path, request.url));
  const reference = request.nextUrl.searchParams.get("order") ?? "";
  if (!/^SC[A-Z0-9]{8,40}$/.test(reference)) return to("/cart");
  const db = createAdminClient();
  const { data: old } = await db.from("orders").select("*").eq("reference", reference).maybeSingle();
  if (!old) return to("/cart");
  if (old.status === "success") return to(`/checkout/complete?order=${old.reference}`);

  const { data: rows } = await db.from("payments").select("course_id, book_id, book_format, quantity").eq("order_id", old.id);
  const refs: CartRef[] = (rows ?? []).flatMap((r): CartRef[] =>
    r.course_id ? [{ type: "course", id: r.course_id }] : r.book_id ? [{ type: r.book_format === "print" ? "print" : r.book_format === "signed" ? "signed" : "ebook", id: r.book_id, qty: r.quantity }] : [],
  );
  const items = (await priceItems(refs, old.user_id ?? (await accountIdByEmail(old.email)))).filter((i) => !i.problem);
  if (!items.length) return to("/courses?payment=nothing-left");

  const billing = { firstName: old.first_name, lastName: old.last_name, email: old.email, phone: old.phone ?? "", country: old.country ?? "", state: old.state ?? "" };
  // Printed books keep the address from the first try, at today's delivery fee.
  let shipping: Shipping | null = null;
  if (items.some((i) => i.type === "print" || i.type === "signed")) {
    if (old.delivery_method === "pickup") {
      shipping = { feeMinor: 0, address: "Pickup or drop-off in Edmonton", city: "Edmonton", postcode: "", method: "pickup" };
    } else {
      const feeMinor = await shippingFee(billing.country);
      if (feeMinor === null || !old.shipping_address) return to("/cart?payment=error");
      shipping = { feeMinor, address: old.shipping_address, city: old.shipping_city ?? "", postcode: old.shipping_postcode ?? "", method: "ship" };
    }
  }
  const order = await createOrder(old.user_id, billing, items, { shipping });
  if (!order) return to("/cart?payment=error");
  await Promise.all([
    db.from("orders").update({ reminders_sent: old.reminders_sent, last_reminded_at: old.last_reminded_at }).eq("id", order.id),
    db.from("orders").update({ status: "failed", note: `Replaced by ${order.reference}`, reminders_sent: 4 }).eq("id", old.id).neq("status", "success"),
    db.from("payments").update({ status: "failed", note: `Replaced by ${order.reference}` }).eq("order_id", old.id).eq("status", "pending"),
  ]);
  const url = await checkoutUrl(order, billing, items.map(itemLabel));
  return url ? NextResponse.redirect(url) : to("/cart?payment=error");
}
