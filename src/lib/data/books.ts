import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

// Books: sold as an e-book (a file in R2), a printed copy (delivered), or both. The books table is server-only,
// so everything here reads with the service role and never hands the file's storage key to the browser.

export type BookCard = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  author: string | null;
  coverUrl: string | null;
  currency: string;
  featured: boolean;
  // Price of each edition on sale, or null when that edition isn't sold.
  ebookMinor: number | null;
  printMinor: number | null;
  // Signed paperback (shares printed stock).
  signedMinor: number | null;
  // Printed copies left; null when stock isn't counted.
  stock: number | null;
};

export type BookDetails = BookCard & {
  description: string | null;
  pages: number | null;
  isbn: string | null;
  language: string | null;
  publisher: string | null;
  publishedOn: string | null;
  fileName: string | null;
  fileSize: number | null;
};

const CARD = "id, slug, title, subtitle, author, cover_url, currency, featured, digital_enabled, digital_price_minor, file_key, print_enabled, print_price_minor, signed_enabled, signed_price_minor, stock";
const DETAILS = `${CARD}, description, pages, isbn, language, publisher, published_on, file_name, file_size`;

type CardRow = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  author: string | null;
  cover_url: string | null;
  currency: string;
  featured: boolean;
  digital_enabled: boolean;
  digital_price_minor: number;
  file_key: string | null;
  print_enabled: boolean;
  print_price_minor: number;
  signed_enabled: boolean;
  signed_price_minor: number;
  stock: number | null;
};

const toCard = (b: CardRow): BookCard => ({
  id: b.id,
  slug: b.slug,
  title: b.title,
  subtitle: b.subtitle,
  author: b.author,
  coverUrl: b.cover_url,
  currency: b.currency,
  featured: b.featured,
  ebookMinor: b.digital_enabled && b.file_key && b.digital_price_minor > 0 ? b.digital_price_minor : null,
  printMinor: b.print_enabled && b.print_price_minor > 0 ? b.print_price_minor : null,
  signedMinor: b.signed_enabled && b.signed_price_minor > 0 ? b.signed_price_minor : null,
  stock: b.stock,
});

// Published books, featured first, then in the order set in Admin > Books.
export async function getBooks(limit = 100): Promise<BookCard[]> {
  const { data } = await createAdminClient()
    .from("books")
    .select(CARD)
    .eq("status", "published")
    .order("featured", { ascending: false })
    .order("sort")
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data ?? []).map(toCard);
}

export async function getBook(slug: string): Promise<BookDetails | null> {
  if (!/^[a-z0-9-]{1,80}$/.test(slug)) return null;
  const { data: b } = await createAdminClient().from("books").select(DETAILS).eq("slug", slug).eq("status", "published").maybeSingle();
  if (!b) return null;
  return { ...toCard(b), description: b.description, pages: b.pages, isbn: b.isbn, language: b.language, publisher: b.publisher, publishedOn: b.published_on, fileName: b.file_name, fileSize: b.file_size };
}

// Ids of the books whose e-book this account has paid for.
export async function ownedEbookIds(userId: string): Promise<Set<string>> {
  const { data } = await createAdminClient().from("payments").select("book_id").eq("user_id", userId).eq("status", "success").eq("book_format", "digital").not("book_id", "is", null);
  return new Set((data ?? []).flatMap((p) => (p.book_id ? [p.book_id] : [])));
}

export type MyEbook = { id: string; slug: string; title: string; author: string | null; coverUrl: string | null; fileName: string | null; fileSize: number | null; boughtAt: string | null };
export type MyPrintOrder = {
  reference: string;
  paidAt: string | null;
  fulfillment: string;
  tracking: string | null;
  address: string;
  items: { title: string; slug: string; coverUrl: string | null; qty: number }[];
};

// Everything book-related an account has bought: e-books to download and printed orders with where they are.
export async function getMyBooks(userId: string): Promise<{ ebooks: MyEbook[]; orders: MyPrintOrder[] }> {
  const { data } = await createAdminClient()
    .from("payments")
    .select("book_format, quantity, paid_at, book:books(id, slug, title, author, cover_url, file_name, file_size, file_key), order:orders(reference, paid_at, fulfillment, tracking, shipping_address, shipping_city, state, country)")
    .eq("user_id", userId)
    .eq("status", "success")
    .not("book_id", "is", null)
    .order("paid_at", { ascending: false });
  const ebooks = new Map<string, MyEbook>();
  const orders = new Map<string, MyPrintOrder>();
  for (const p of data ?? []) {
    if (!p.book) continue;
    if (p.book_format === "digital") {
      if (!ebooks.has(p.book.id) && p.book.file_key)
        ebooks.set(p.book.id, { id: p.book.id, slug: p.book.slug, title: p.book.title, author: p.book.author, coverUrl: p.book.cover_url, fileName: p.book.file_name, fileSize: p.book.file_size, boughtAt: p.paid_at });
    } else if (p.order) {
      const o = orders.get(p.order.reference) ?? {
        reference: p.order.reference,
        paidAt: p.order.paid_at,
        fulfillment: p.order.fulfillment,
        tracking: p.order.tracking,
        address: [p.order.shipping_address, p.order.shipping_city, p.order.state, p.order.country].filter(Boolean).join(", "),
        items: [],
      };
      o.items.push({ title: p.book.title, slug: p.book.slug, coverUrl: p.book.cover_url, qty: p.quantity });
      orders.set(o.reference, o);
    }
  }
  return { ebooks: [...ebooks.values()], orders: [...orders.values()] };
}

// What it costs to deliver printed books to `country`, or null when they can't be sent there. A rate saved for
// country '*' covers every country without its own rate.
export async function shippingFee(country: string): Promise<number | null> {
  const name = country.trim();
  if (!name) return null;
  const { data } = await createAdminClient().from("shipping_rates").select("country, fee_minor").in("country", [name, "*"]);
  const rate = (data ?? []).find((r) => r.country === name) ?? (data ?? []).find((r) => r.country === "*");
  return rate ? rate.fee_minor : null;
}

export const FULFILLMENT_LABELS: Record<string, string> = { unfulfilled: "Preparing", shipped: "On its way", delivered: "Delivered", none: "" };
