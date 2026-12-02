import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft } from "lucide-react";
import { BookBuy } from "@/components/market/BookBuy";
import { BookCover } from "@/components/market/BookGrid";
import { getBook, ownedEbookIds } from "@/lib/data/books";
import { formatBytes, formatDate } from "@/lib/format";
import { JsonLd, breadcrumbs } from "@/lib/seo";
import { createClient } from "@/lib/supabase/server";
import { sessionUser } from "@/lib/supabase/session";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const book = await getBook((await params).slug);
  if (!book) return { title: "Book not found", robots: { index: false } };
  const description = book.subtitle || (book.description ?? "").slice(0, 160) || `${book.title}${book.author ? ` by ${book.author}` : ""}.`;
  return {
    title: book.title,
    description,
    alternates: { canonical: `/books/${book.slug}` },
    openGraph: { type: "book", title: book.title, description, images: book.coverUrl ? [book.coverUrl] : undefined },
    twitter: { card: book.coverUrl ? "summary_large_image" : "summary", title: book.title, description },
  };
}

// A book's public page: cover, what it's about, and the buy box for its editions.
export default function BookPage({ params }: Props) {
  return (
    <div className="et-mkt">
      <Link href="/books" className="et-back">
        <ArrowLeft size={15} /> All books
      </Link>
      <Suspense fallback={<div className="et-skel" style={{ height: 640 }} />}>
        <Book params={params} />
      </Suspense>
    </div>
  );
}

async function Book({ params }: Props) {
  const book = await getBook((await params).slug);
  if (!book) notFound();
  await connection();
  const viewer = await sessionUser(await createClient());
  const ownsEbook = viewer ? (await ownedEbookIds(viewer.id)).has(book.id) : false;
  const facts = [
    ["Author", book.author],
    ["Pages", book.pages ? String(book.pages) : null],
    ["Language", book.language],
    ["Publisher", book.publisher],
    ["Published", book.publishedOn ? formatDate(book.publishedOn) : null],
    ["ISBN", book.isbn],
    ["E-book file", book.ebookMinor !== null && book.fileName ? `${(book.fileName.split(".").pop() ?? "").toUpperCase()}${book.fileSize ? `, ${formatBytes(book.fileSize)}` : ""}` : null],
  ].filter((f): f is [string, string] => !!f[1]);
  const prices = [book.ebookMinor, book.printMinor].filter((p): p is number => p !== null);

  return (
    <>
      <JsonLd
        data={[
          {
            "@context": "https://schema.org",
            "@type": "Book",
            name: book.title,
            ...(book.author ? { author: { "@type": "Person", name: book.author } } : {}),
            ...(book.coverUrl ? { image: book.coverUrl } : {}),
            ...(book.isbn ? { isbn: book.isbn } : {}),
            ...(book.pages ? { numberOfPages: book.pages } : {}),
            ...(prices.length ? { offers: { "@type": "AggregateOffer", priceCurrency: book.currency, lowPrice: Math.min(...prices) / 100, highPrice: Math.max(...prices) / 100, offerCount: prices.length } } : {}),
          },
          breadcrumbs([
            { name: "Books", path: "/books" },
            { name: book.title, path: `/books/${book.slug}` },
          ]),
        ]}
      />
      <article className="et-book-page">
        <div className="et-book-page-cover">
          <BookCover url={book.coverUrl} title={book.title} />
        </div>
        <div className="et-book-page-main">
          <header>
            <h1>{book.title}</h1>
            {book.subtitle && <p className="et-book-sub">{book.subtitle}</p>}
            {book.author && <p className="et-book-by">By {book.author}</p>}
          </header>
          <section className="et-card et-card-pad">
            <BookBuy book={book} ownsEbook={ownsEbook} />
          </section>
          {book.description && (
            <section className="et-book-about">
              <h2>About this book</h2>
              {book.description.split(/\n{2,}/).map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </section>
          )}
          {facts.length > 0 && (
            <section className="et-book-about">
              <h2>Details</h2>
              <dl className="et-book-facts">
                {facts.map(([label, value]) => (
                  <div key={label}>
                    <dt>{label}</dt>
                    <dd>{value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </div>
      </article>
    </>
  );
}
