import { Suspense } from "react";
import Link from "next/link";
import { Truck } from "lucide-react";
import { requireAdmin } from "@/lib/admin";
import { formatDate, formatMoney } from "@/lib/format";
import { OrderForm } from "./OrderForm";

export const metadata = { title: "Printed orders" };

type Props = { searchParams: Promise<{ show?: string }> };

const TABS = [
  ["unfulfilled", "To send"],
  ["shipped", "Sent"],
  ["delivered", "Delivered"],
  ["all", "All"],
] as const;

// Paid orders that include a printed book: who it goes to, what to pack, and where it is.
export default function BookOrdersPage({ searchParams }: Props) {
  return (
    <div className="et-page">
      <div className="et-page-head">
        <div>
          <h1>Printed orders</h1>
          <p>Paid orders with a printed book. Mark an order as sent and the buyer gets an email with the tracking note.</p>
        </div>
      </div>
      <Suspense fallback={<div className="et-skel" style={{ height: 480 }} />}>
        <Orders searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Orders({ searchParams }: Props) {
  const { show: asked } = await searchParams;
  const show = TABS.some(([v]) => v === asked) ? asked! : "unfulfilled";
  const { db } = await requireAdmin("books");
  let query = db
    .from("orders")
    .select("id, reference, first_name, last_name, email, phone, country, state, shipping_address, shipping_city, shipping_postcode, shipping_minor, fulfillment, tracking, paid_at, currency")
    .eq("status", "success")
    .order("paid_at", { ascending: false })
    .limit(200);
  query = show === "all" ? query.neq("fulfillment", "none") : query.eq("fulfillment", show);
  const { data: orders } = await query;
  const ids = (orders ?? []).map((o) => o.id);
  const { data: lines } = ids.length ? await db.from("payments").select("order_id, quantity, book_format, book:books(title)").in("order_id", ids).in("book_format", ["print", "signed"]) : { data: [] };

  return (
    <section className="et-card">
      <div className="et-filters">
        <nav className="et-seg" aria-label="Filter orders">
          {TABS.map(([v, label]) => (
            <Link key={v} href={`/admin/books/orders?show=${v}`} className={show === v ? "is-on" : ""}>
              {label}
            </Link>
          ))}
        </nav>
      </div>
      {orders?.length ? (
        <div className="et-table-wrap">
          <table className="et-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Books</th>
                <th>Deliver to</th>
                <th>Status and tracking</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id}>
                  <td style={{ whiteSpace: "nowrap" }}>
                    <b>{o.reference}</b>
                    <small style={{ display: "block", color: "var(--a-muted)" }}>{formatDate(o.paid_at)}</small>
                    <small style={{ display: "block", color: "var(--a-muted)" }}>Delivery {formatMoney(o.shipping_minor, o.currency)}</small>
                  </td>
                  <td>
                    {(lines ?? [])
                      .filter((l) => l.order_id === o.id)
                      .map((l, i) => (
                        <span key={i} style={{ display: "block" }}>
                          {l.quantity} x {l.book?.title ?? "Book"}
                        </span>
                      ))}
                  </td>
                  <td>
                    <b>
                      {o.first_name} {o.last_name}
                    </b>
                    <small style={{ display: "block" }}>{[o.shipping_address, o.shipping_city, o.state, o.shipping_postcode, o.country].filter(Boolean).join(", ")}</small>
                    <small style={{ display: "block", color: "var(--a-muted)" }}>
                      {o.phone} · {o.email}
                    </small>
                  </td>
                  <td>
                    <OrderForm id={o.id} fulfillment={o.fulfillment} tracking={o.tracking} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="et-cp-empty">
          <span>
            <Truck size={20} />
          </span>
          <b>{show === "unfulfilled" ? "Nothing to send" : "No orders here"}</b>
          <p>Paid orders with a printed book show up here.</p>
        </div>
      )}
    </section>
  );
}
