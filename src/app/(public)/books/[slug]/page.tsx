import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft } from "lucide-react";
import { BookArticle } from "@/components/market/BookArticle";
import { getBook, ownedEbookIds } from "@/lib/data/books";
import { JsonLd, breadcrumbs } from "@/lib/seo";
import { createClient } from "@/lib/supabase/server";
import { sessionUser } from "@/lib/supabase/session";
import { ReaderNotesForm } from "../../ReaderNotesForm";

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
  const prices = [book.ebookMinor, book.printMinor, book.signedMinor].filter((p): p is number => p !== null);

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
      <BookArticle book={book} ownsEbook={ownsEbook} />
      {book.slug === "small-money-big-brand" && <ReaderNotesForm />}
    </>
  );
}
