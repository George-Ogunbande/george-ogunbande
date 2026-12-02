import { Suspense } from "react";
import type { Metadata } from "next";
import { connection } from "next/server";
import { BookGrid } from "@/components/market/BookGrid";
import { getBooks } from "@/lib/data/books";

export const metadata: Metadata = { title: "Books", description: "Books available as an e-book or a printed copy.", alternates: { canonical: "/books" } };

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
    </div>
  );
}

async function Books() {
  await connection();
  const books = await getBooks();
  if (!books.length) return <p className="et-empty">Books will appear here once they&apos;re published.</p>;
  return <BookGrid books={books} />;
}
