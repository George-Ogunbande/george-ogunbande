import { Suspense } from "react";
import Link from "next/link";
import { BookText, Download, Truck } from "lucide-react";
import { EmptyMini, PageHead } from "@/components/dash/ui";
import { BookCover } from "@/components/market/BookGrid";
import { getCurrentUser } from "@/lib/auth";
import { FULFILLMENT_LABELS, getMyBooks } from "@/lib/data/books";
import { formatBytes, formatDate } from "@/lib/format";

export const metadata = { title: "My books" };

type Props = { searchParams: Promise<{ download?: string }> };

// E-books the learner has bought (with their download) and printed orders with where they are.
export default function MyBooksPage({ searchParams }: Props) {
  return (
    <div className="et-page">
      <PageHead title="My books" sub="Download your e-books and follow your printed orders." />
      <Suspense fallback={<div className="et-skel" style={{ height: 320 }} />}>
        <MyBooks searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

const TONE: Record<string, string> = { unfulfilled: "amber", shipped: "blue", delivered: "green" };

async function MyBooks({ searchParams }: Props) {
  const [user, { download }] = await Promise.all([getCurrentUser(), searchParams]);
  const { ebooks, orders } = await getMyBooks(user.id);
  if (!ebooks.length && !orders.length)
    return (
      <section className="et-card">
        <EmptyMini icon={BookText} title="No books yet" action={{ href: "/library/browse", label: "Browse" }}>
          Books you buy show up here. E-books download straight away.
        </EmptyMini>
      </section>
    );
  return (
    <>
      {download === "unavailable" && <p className="et-flash et-flash-err">That download isn&apos;t available on this account. If you bought it with another email, sign in with that one.</p>}
      {ebooks.length > 0 && (
        <section className="et-card">
          <div className="et-card-head">
            <h2>E-books</h2>
          </div>
          <ul className="et-mybooks">
            {ebooks.map((b) => (
              <li key={b.id}>
                <BookCover url={b.coverUrl} title={b.title} />
                <div>
                  <Link href={`/books/${b.slug}`}>
                    <b>{b.title}</b>
                  </Link>
                  <small>
                    {[b.author, b.fileName ? (b.fileName.split(".").pop() ?? "").toUpperCase() : null, b.fileSize ? formatBytes(b.fileSize) : null].filter(Boolean).join(" · ")}
                  </small>
                </div>
                <a href={`/api/books/${b.id}/download`} className="et-btn et-btn-primary et-btn-sm">
                  <Download size={14} /> Download
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
      {orders.length > 0 && (
        <section className="et-card">
          <div className="et-card-head">
            <h2>Printed orders</h2>
          </div>
          <ul className="et-mybooks">
            {orders.map((o) => (
              <li key={o.reference}>
                <BookCover url={o.items[0]?.coverUrl ?? null} title={o.items[0]?.title ?? "Book"} />
                <div>
                  <b>{o.items.map((i) => `${i.title}${i.qty > 1 ? ` x ${i.qty}` : ""}`).join(", ")}</b>
                  <small>
                    Order {o.reference} · {formatDate(o.paidAt)}
                  </small>
                  <small>
                    <Truck size={12} /> {o.address}
                  </small>
                  {o.tracking && <small>Tracking: {o.tracking}</small>}
                </div>
                <span className={`et-status et-status-${TONE[o.fulfillment] ?? "grey"}`}>{FULFILLMENT_LABELS[o.fulfillment] || "Preparing"}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
