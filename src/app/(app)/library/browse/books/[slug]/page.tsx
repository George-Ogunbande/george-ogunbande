import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft } from "lucide-react";
import { BookArticle } from "@/components/market/BookArticle";
import { getBook, ownedEbookIds } from "@/lib/data/books";
import { createClient } from "@/lib/supabase/server";
import { sessionUser } from "@/lib/supabase/session";

type Props = { params: Promise<{ slug: string }> };

export const metadata = { title: "Book" };

// A book inside the account area, so buyers can browse and buy without leaving it.
export default function BookInApp({ params }: Props) {
  return (
    <div className="et-page">
      <Link href="/library/browse" className="et-back">
        <ArrowLeft size={15} /> Browse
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
  return <BookArticle book={book} ownsEbook={ownsEbook} />;
}
