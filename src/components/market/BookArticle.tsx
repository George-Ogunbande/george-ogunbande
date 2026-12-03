import { BookBuy } from "@/components/market/BookBuy";
import { BookCover } from "@/components/market/BookGrid";
import type { BookDetails } from "@/lib/data/books";
import { formatBytes, formatDate } from "@/lib/format";

// A book's cover, buy box, description and details. Used by the public page and by Browse inside the account area.
export function BookArticle({ book, ownsEbook }: { book: BookDetails; ownsEbook: boolean }) {
  const facts = [
    ["Author", book.author],
    ["Pages", book.pages ? String(book.pages) : null],
    ["Language", book.language],
    ["Publisher", book.publisher],
    ["Published", book.publishedOn ? formatDate(book.publishedOn) : null],
    ["ISBN", book.isbn],
    ["E-book file", book.ebookMinor !== null && book.fileName ? `${(book.fileName.split(".").pop() ?? "").toUpperCase()}${book.fileSize ? `, ${formatBytes(book.fileSize)}` : ""}` : null],
  ].filter((f): f is [string, string] => !!f[1]);
  return (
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
  );
}
