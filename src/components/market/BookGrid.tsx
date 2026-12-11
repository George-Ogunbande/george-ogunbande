import Link from "next/link";
import { BookText } from "lucide-react";
import { formatPrice } from "@/lib/format";
import type { BookCard } from "@/lib/data/books";

// What a book costs, from its cheapest edition on sale.
export function bookPriceLabel(b: Pick<BookCard, "ebookMinor" | "printMinor" | "signedMinor" | "currency">) {
  const prices = [b.ebookMinor, b.printMinor, b.signedMinor].filter((p): p is number => p !== null);
  if (!prices.length) return "Coming soon";
  const low = Math.min(...prices);
  return prices.length > 1 && prices[0] !== prices[1] ? `From ${formatPrice(low, b.currency)}` : formatPrice(low, b.currency);
}

export function BookCover({ url, title }: { url: string | null; title: string }) {
  return (
    <span className="et-book-cover">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {url ? <img src={url} alt={`Cover of ${title}`} loading="lazy" /> : <><BookText size={26} strokeWidth={1.5} /><small>{title}</small></>}
    </span>
  );
}

// Book cards for the public site. Each opens the book's page, where the edition is chosen and bought.
// `list` shows compact rows (cover on the left), which suits the signed-in Browse page.
export function BookGrid({ books, basePath = "/books", list = false }: { books: BookCard[]; basePath?: string; list?: boolean }) {
  return (
    <div className={list ? "et-book-list" : "et-book-grid"}>
      {books.map((b) => (
        <article key={b.id} className={`et-book-card${list ? " is-row" : ""}`}>
          <Link href={`${basePath}/${b.slug}`} className="et-book-card-link" aria-label={`View ${b.title}`} />
          <BookCover url={b.coverUrl} title={b.title} />
          <div className="et-book-card-body">
            <h3>{b.title}</h3>
            {b.author && <p className="et-book-by">{b.author}</p>}
            <p className="et-book-formats">
              {b.ebookMinor !== null && <span>E-book</span>}
              {b.printMinor !== null && <span>Paperback</span>}
              {b.signedMinor !== null && <span>Signed</span>}
            </p>
            <b className="et-book-price">{bookPriceLabel(b)}</b>
          </div>
        </article>
      ))}
    </div>
  );
}
