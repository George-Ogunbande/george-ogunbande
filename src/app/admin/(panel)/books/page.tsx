import { Suspense } from "react";
import Link from "next/link";
import { BookText, PackageCheck, Plus, TrendingUp, Truck } from "lucide-react";
import { Stat } from "@/components/dash/ui";
import { requireAdmin } from "@/lib/admin";
import { compactMoney, formatMoney } from "@/lib/format";

export const metadata = { title: "Books" };

export default function BooksAdminPage() {
  return (
    <div className="et-page">
      <div className="et-page-head">
        <div>
          <h1>Books</h1>
          <p>Books sold on the site as an e-book, a printed copy, or both.</p>
        </div>
        <Link href="/admin/books/new" className="et-btn et-btn-primary">
          <Plus size={15} /> New book
        </Link>
      </div>
      <Suspense fallback={<div className="et-skel" style={{ height: 480 }} />}>
        <Books />
      </Suspense>
    </div>
  );
}

async function Books() {
  const { db } = await requireAdmin("books");
  const [{ data: books }, { data: sales }, { count: toSend }] = await Promise.all([
    db.from("books").select("id, slug, title, author, cover_url, status, featured, digital_enabled, digital_price_minor, file_key, print_enabled, print_price_minor, stock").order("sort").order("created_at", { ascending: false }),
    db.from("payments").select("book_id, amount_minor, quantity, book_format").eq("status", "success").not("book_id", "is", null),
    db.from("orders").select("id", { count: "exact", head: true }).eq("status", "success").eq("fulfillment", "unfulfilled"),
  ]);
  const stats = new Map<string, { ebooks: number; copies: number; earned: number }>();
  for (const s of sales ?? []) {
    if (!s.book_id) continue;
    const t = stats.get(s.book_id) ?? { ebooks: 0, copies: 0, earned: 0 };
    if (s.book_format === "print" || s.book_format === "signed") t.copies += s.quantity;
    else t.ebooks += 1;
    t.earned += s.amount_minor;
    stats.set(s.book_id, t);
  }
  const all = [...stats.values()];
  const rows = books ?? [];

  return (
    <>
      <div className="et-stats">
        <Stat label="Published books" value={rows.filter((b) => b.status === "published").length} icon={BookText} />
        <Stat label="E-books sold" value={all.reduce((n, t) => n + t.ebooks, 0)} icon={PackageCheck} />
        <Stat label="Printed copies sold" value={all.reduce((n, t) => n + t.copies, 0)} icon={Truck} href="/admin/books/orders" hint={toSend ? `${toSend} to send` : "Nothing waiting"} />
        <Stat label="Book sales" value={compactMoney(all.reduce((n, t) => n + t.earned, 0))} icon={TrendingUp} hint="Without delivery fees" />
      </div>
      <section className="et-card">
        {rows.length ? (
          <div className="et-table-wrap">
            <table className="et-table">
              <thead>
                <tr>
                  <th>Book</th>
                  <th>E-book</th>
                  <th>Printed copy</th>
                  <th>Stock</th>
                  <th>Sold</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((b) => {
                  const t = stats.get(b.id) ?? { ebooks: 0, copies: 0, earned: 0 };
                  return (
                    <tr key={b.id}>
                      <td>
                        <Link href={`/admin/books/${b.id}`} className="et-book-row">
                          <span className="et-book-cover is-xs">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            {b.cover_url ? <img src={b.cover_url} alt="" /> : <BookText size={16} />}
                          </span>
                          <span>
                            <b>{b.title}</b>
                            {b.author && <small>{b.author}</small>}
                          </span>
                        </Link>
                      </td>
                      <td>{b.digital_enabled ? (b.file_key ? formatMoney(b.digital_price_minor) : "No file yet") : "Off"}</td>
                      <td>{b.print_enabled ? formatMoney(b.print_price_minor) : "Off"}</td>
                      <td>{!b.print_enabled ? "-" : b.stock === null ? "Not counted" : b.stock === 0 ? <span className="et-status et-status-red">Out</span> : b.stock}</td>
                      <td style={{ whiteSpace: "nowrap" }}>
                        {t.ebooks + t.copies}
                        {t.earned > 0 && <small style={{ display: "block", color: "var(--a-muted)" }}>{formatMoney(t.earned)}</small>}
                      </td>
                      <td>
                        <span className={`et-status et-status-${b.status === "published" ? "green" : "grey"}`}>{b.status === "published" ? "Published" : "Draft"}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="et-cp-empty">
            <span>
              <BookText size={20} />
            </span>
            <b>No books yet</b>
            <p>Add your first book, upload the e-book file or set a price for printed copies, then publish it.</p>
            <Link href="/admin/books/new" className="et-btn et-btn-primary">
              <Plus size={15} /> New book
            </Link>
          </div>
        )}
      </section>
    </>
  );
}
