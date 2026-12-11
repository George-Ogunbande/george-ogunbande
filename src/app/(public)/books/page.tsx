import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowUpRight, BookOpen } from "lucide-react";
import { BookGrid } from "@/components/market/BookGrid";
import { getBooks } from "@/lib/data/books";
import { ClosingCta, FaqSection, PageHero } from "../PageBits";
import { AMAZON, FAQ, FRAMEWORKS, mail } from "../content";
import { WaitlistForm } from "../WaitlistForm";
import { JsonLd, book } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Books",
  description:
    "Small Money Big Brand and Tales Told by an Idiot by George Ogunbande: practical frameworks and honest lessons for building a business.",
  alternates: { canonical: "/books" },
};

// George's books: the two titles up top, then every published book from Admin > Books in the bookshop grid.
export default function BooksPage() {
  return (
    <div className="gx-home gx-ab">
      <JsonLd
        data={[
          book({ name: "Small Money Big Brand", description: "Build a powerful brand, win loyal customers, and create lasting impact, even on a tight budget. Six frameworks for founders and small business owners.", image: "/author/cover-smbb.jpg", path: "/books" }),
          book({ name: "Tales Told by an Idiot", description: "Sixteen business mistakes and the lessons they leave behind.", image: "/author/cover-tales.jpg", path: "/books#tales" }),
        ]}
      />
      <PageHero
        eyebrow="The books"
        title={
          <>
            Ideas you can
            <br />
            put <em>to work.</em>
          </>
        }
        lead="Practical books for founders and small business owners: frameworks for building on a small budget, and honest lessons from the mistakes along the way."
        actions={
          <>
            <Link href="/books/small-money-big-brand" className="gx-btn gx-btn-gold">
              Buy Small Money Big Brand <ArrowUpRight size={15} />
            </Link>
            <Link href="/#free-chapter" className="gx-btn gx-ab-ghost">
              Read a free chapter
            </Link>
          </>
        }
        aside={
          <div className="gx-pg-covers">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/author/cover-smbb.jpg" alt="Small Money Big Brand book cover" fetchPriority="high" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/author/cover-tales.jpg" alt="Tales Told by an Idiot book cover" />
          </div>
        }
      />

      {/* Small Money Big Brand */}
      <section className="gx-sec gx-pg-book">
        <div className="gx-pg-book-photo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/author/smbb-hand.webp" alt="A hand holding a copy of Small Money Big Brand" loading="lazy" />
        </div>
        <div className="gx-pg-book-copy">
          <p className="gx-eyebrow">Small Money Big Brand</p>
          <h2>
            Build a powerful brand,
            <br />
            even on a <em>tight budget.</em>
          </h2>
          <p>
            For aspiring founders and small business owners. Six chapters connect how you think, understand customers, build systems, organize a team, show up, and keep the customers you earn.
          </p>
          <ol className="gx-pg-fw">
            {FRAMEWORKS.map((f) => (
              <li key={f.name}>
                <b>{f.name}</b>
                <span>{f.title}</span>
              </li>
            ))}
          </ol>
          <div className="gx-ab-actions">
            <Link href="/books/small-money-big-brand" className="gx-btn gx-btn-navy">
              Buy the book <ArrowUpRight size={15} />
            </Link>
            <a href={AMAZON} target="_blank" rel="noopener noreferrer" className="gx-btn gx-cta-ghost">
              Buy on Amazon.ca
            </a>
          </div>
        </div>
      </section>

      {/* Tales Told by an Idiot */}
      <section className="gx-sec gx-pg-book is-flip" id="tales">
        <div className="gx-pg-book-photo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/author/tales-hand.webp" alt="A hand pulling Tales Told by an Idiot from a bookshelf" loading="lazy" />
        </div>
        <div className="gx-pg-book-copy">
          <p className="gx-eyebrow">Stories · Mistakes · Lessons</p>
          <h2>
            Tales Told
            <br />
            by an <em>Idiot.</em>
          </h2>
          <p>Sixteen business mistakes and the lessons they leave behind. Coming soon. Join the waitlist and you&apos;ll be first to know when copies are ready.</p>
          <WaitlistForm list="book:tales" done="You're on the list. George will email you when copies are ready." />
        </div>
      </section>

      {/* Bookshop: only shown once Admin > Books has a published book */}
      <Suspense fallback={null}>
        <Bookshop />
      </Suspense>

      {/* Bulk orders */}
      <section className="gx-sec gx-pg-tight">
        <div className="gx-pg-bulk">
          <span className="gx-pg-bulk-icon" aria-hidden="true">
            <BookOpen size={22} />
          </span>
          <div>
            <h3>Good ideas are better shared.</h3>
            <p>Books for your team, event or organization. Signed copies and bulk orders go directly to George.</p>
          </div>
          <a href={mail("Bulk book order")} className="gx-btn gx-btn-gold">
            Ask about bulk orders <ArrowUpRight size={15} />
          </a>
        </div>
      </section>

      <FaqSection items={[FAQ[0], FAQ[1], FAQ[2], FAQ[3]]} intro="Answers about the books, where to buy them and reading a sample first." />

      <ClosingCta />
    </div>
  );
}

async function Bookshop() {
  await connection();
  const books = await getBooks();
  if (!books.length) return null;
  return (
    <section className="gx-sec gx-pg-shop" id="shop">
      <div className="gx-head">
        <div>
          <p className="gx-eyebrow">The bookshop</p>
          <h2>
            E-book, paperback
            <br />
            <em>or signed.</em>
          </h2>
        </div>
        <p className="gx-aside">Download the e-book straight away, or get a paperback: free pickup or drop-off in Edmonton, or delivered anywhere in Canada.</p>
      </div>
      <BookGrid books={books} />
    </section>
  );
}
