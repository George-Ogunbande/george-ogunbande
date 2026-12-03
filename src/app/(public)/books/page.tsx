import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { ArrowRight, ArrowUpRight, BookOpen } from "lucide-react";
import { BookGrid } from "@/components/market/BookGrid";
import { getBooks } from "@/lib/data/books";

export const metadata: Metadata = { title: "Books", description: "Books available as an e-book or a printed copy.", alternates: { canonical: "/books" } };

const EMAIL = "info@georgeogunbande.com";
const TALES_PREORDER = "https://buy.stripe.com/5kQbJ00TT2U7bneabja7C00";
const mail = (subject: string) => `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}`;

// Every published book. Books are added in Admin > Books.
export default function BooksPage() {
  return (
    <div className="et-mkt">
      <section className="et-mkt-hero is-tight">
        <h1>Books</h1>
        <p>Read on your phone or laptop with the e-book, or have a printed copy delivered.</p>
      </section>
      <Suspense fallback={<div className="et-skel" style={{ height: 520 }} />}>
        <Books />
      </Suspense>
      <div className="gx-home">
        <section className="gx-sec gx-books-extra">
            <div className="gx-tales">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/author/cover-tales.jpg" alt="Tales Told by an Idiot book cover" />
              <div>
                <p className="gx-eyebrow">Stories · Mistakes · Lessons</p>
                <h3>Tales Told by an Idiot</h3>
              </div>
              <div>
                <p>Sixteen business mistakes and the lessons they leave behind. Paperback preorders are available through Stripe.</p>
                <div className="gx-row">
                  <a href={TALES_PREORDER} target="_blank" rel="noopener noreferrer" className="gx-link is-gold">
                    View preorder options <ArrowUpRight size={14} />
                  </a>
                  <a href={mail("Direct order: Tales Told by an Idiot")} className="gx-link is-quiet">
                    Enquire about a direct order <ArrowRight size={14} />
                  </a>
                </div>
              </div>
            </div>

            <div className="gx-bulk">
              <BookOpen size={18} />
              <p>
                <b>Good ideas are better shared.</b> Books for your team, event, or organization.
              </p>
              <a href={mail("Bulk book order")} className="gx-link is-gold">
                Ask about bulk orders <ArrowUpRight size={14} />
              </a>
            </div>
        </section>
      </div>
    </div>
  );
}

async function Books() {
  await connection();
  const books = await getBooks();
  if (!books.length) return <p className="et-empty">Books will appear here once they&apos;re published.</p>;
  return <BookGrid books={books} />;
}
