"use client";
import { useState } from "react";
import Link from "next/link";
import { BookText, Download, FileText, Truck } from "lucide-react";
import { AddToCart } from "@/components/market/AddToCart";
import { formatPrice } from "@/lib/format";

type Edition = "ebook" | "print";
type Props = {
  book: { id: string; slug: string; title: string; coverUrl: string | null; currency: string; ebookMinor: number | null; printMinor: number | null; stock: number | null };
  // The signed-in visitor already bought the e-book.
  ownsEbook: boolean;
};

// The buy box on a book's page: pick the e-book or the printed copy, then add it to the cart or buy now.
export function BookBuy({ book, ownsEbook }: Props) {
  const soldOut = book.printMinor !== null && book.stock !== null && book.stock <= 0;
  const options: { key: Edition; label: string; note: string; price: number; icon: typeof FileText; disabled: boolean }[] = [];
  if (book.ebookMinor !== null) options.push({ key: "ebook", label: "E-book", note: ownsEbook ? "You own this" : "Download straight after payment", price: book.ebookMinor, icon: FileText, disabled: false });
  if (book.printMinor !== null)
    options.push({ key: "print", label: "Printed copy", note: soldOut ? "Out of stock" : book.stock !== null && book.stock <= 5 ? `Only ${book.stock} left` : "Delivered to your address", price: book.printMinor, icon: BookText, disabled: soldOut });
  const first = options.find((o) => !o.disabled && !(o.key === "ebook" && ownsEbook)) ?? options[0];
  const [edition, setEdition] = useState<Edition | undefined>(first?.key);
  const chosen = options.find((o) => o.key === edition);

  if (!options.length) return <p className="et-book-soon">This book isn&apos;t on sale yet. Check back soon.</p>;

  return (
    <div className="et-book-buy">
      <div className="et-book-editions" role="radiogroup" aria-label="Edition">
        {options.map((o) => (
          <button key={o.key} type="button" role="radio" aria-checked={edition === o.key} disabled={o.disabled} className={`et-book-edition${edition === o.key ? " is-on" : ""}`} onClick={() => setEdition(o.key)}>
            <o.icon size={18} />
            <span>
              <b>{o.label}</b>
              <small>{o.note}</small>
            </span>
            <strong>{formatPrice(o.price, book.currency)}</strong>
          </button>
        ))}
      </div>
      {chosen?.key === "ebook" && ownsEbook ? (
        <Link href="/library/books" className="et-btn et-btn-primary et-ud-cta et-book-get">
          <Download size={16} /> Go to my books
        </Link>
      ) : chosen && !chosen.disabled ? (
        <AddToCart
          key={chosen.key}
          item={{ type: chosen.key, id: book.id, slug: book.slug, title: book.title, kind: chosen.key, priceMinor: chosen.price, currency: book.currency, coverUrl: book.coverUrl, qty: 1 }}
        />
      ) : null}
      {chosen?.key === "print" && !chosen.disabled && (
        <p className="et-book-ship">
          <Truck size={14} /> Delivery is added at checkout. You can change the number of copies in your cart.
        </p>
      )}
    </div>
  );
}
