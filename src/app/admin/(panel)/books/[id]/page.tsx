import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { requireAdmin } from "@/lib/admin";
import { formatMoney } from "@/lib/format";
import { BookForm } from "../BookForm";

export const metadata = { title: "Book" };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ created?: string }> };

export default function BookPage(props: Props) {
  return (
    <div className="et-page">
      <Link href="/admin/books" className="et-back">
        <ArrowLeft size={15} /> Books
      </Link>
      <Suspense fallback={<div className="et-skel" style={{ height: 640 }} />}>
        <Book {...props} />
      </Suspense>
    </div>
  );
}

async function Book({ params, searchParams }: Props) {
  const [{ id }, { created }] = await Promise.all([params, searchParams]);
  const { db } = await requireAdmin("books");
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const [{ data: book }, { data: sales }] = await Promise.all([
    db
      .from("books")
      .select("id, slug, title, subtitle, author, description, cover_url, status, featured, digital_enabled, digital_price_minor, file_name, print_enabled, print_price_minor, signed_enabled, signed_price_minor, stock, pages, isbn, language, publisher, published_on")
      .eq("id", id)
      .maybeSingle(),
    db.from("payments").select("amount_minor, quantity, book_format").eq("book_id", id).eq("status", "success"),
  ]);
  if (!book) notFound();
  const ebooks = (sales ?? []).filter((s) => s.book_format === "digital").length;
  const copies = (sales ?? []).filter((s) => s.book_format === "print" || s.book_format === "signed").reduce((n, s) => n + s.quantity, 0);
  const earned = (sales ?? []).reduce((n, s) => n + s.amount_minor, 0);

  return (
    <>
      <div className="et-page-head">
        <div>
          <h1 className="et-cp-title-row">
            {book.title}
            <span className={`et-status et-status-${book.status === "published" ? "green" : "grey"}`}>{book.status === "published" ? "Published" : "Draft"}</span>
          </h1>
          <p>
            {ebooks} {ebooks === 1 ? "e-book" : "e-books"} and {copies} printed {copies === 1 ? "copy" : "copies"} sold{earned ? ` · ${formatMoney(earned)} earned` : ""}
          </p>
        </div>
        {book.status === "published" && (
          <Link href={`/books/${book.slug}`} className="et-btn et-btn-ghost" target="_blank">
            <ExternalLink size={15} /> View on site
          </Link>
        )}
      </div>
      {created && <p className="et-flash et-flash-ok">Book created.{book.status === "published" ? "" : " Switch on Published when it's ready to sell."}</p>}
      <BookForm book={book} defaultAuthor="" />
    </>
  );
}
