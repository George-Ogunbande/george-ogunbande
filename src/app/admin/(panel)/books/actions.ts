"use server";
import { refresh } from "next/cache";
import { after } from "next/server";
import { redirect } from "next/navigation";
import { audit, requireAdmin } from "@/lib/admin";
import { emailBookShipped } from "@/lib/email/notify";
import { toMinor, slugify } from "@/lib/format";
import type { FormState } from "@/lib/form-state";
import { MAX_PRICE_MINOR } from "@/lib/validate";
import { deleteObject, keyFromUrl } from "@/lib/r2";

const str = (fd: FormData, key: string, max = 200) => String(fd.get(key) ?? "").trim().slice(0, max);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

// Create (no id) or update a book from the book form.
export async function saveBook(_prev: FormState, fd: FormData): Promise<FormState> {
  const { admin, db } = await requireAdmin("books");
  const id = str(fd, "id", 40);
  const title = str(fd, "title", 160);
  const slug = slugify(str(fd, "slug", 80) || title);
  const digital = fd.get("digital_enabled") === "on";
  const print = fd.get("print_enabled") === "on";
  const digitalPrice = toMinor(str(fd, "digital_price", 20));
  const printPrice = toMinor(str(fd, "print_price", 20));
  // Signed paperback: offered whenever printed copies are on and a price is set.
  const signedPrice = toMinor(str(fd, "signed_price", 20));
  const stockText = str(fd, "stock", 10);
  const pagesText = str(fd, "pages", 10);
  const stock = stockText === "" ? null : Number(stockText);
  const pages = pagesText === "" ? null : Number(pagesText);
  const publishedOn = str(fd, "published_on", 10);

  if (!title) return { error: "Give the book a title." };
  if (!slug) return { error: "The web address can only use letters, numbers and dashes." };
  if (stock !== null && !(Number.isInteger(stock) && stock >= 0)) return { error: "Stock is a whole number. Leave it empty if you don't count copies." };
  if (pages !== null && !(Number.isInteger(pages) && pages > 0)) return { error: "Pages is a whole number." };
  if (publishedOn && !/^\d{4}-\d{2}-\d{2}$/.test(publishedOn)) return { error: "Pick a valid publication date." };

  // The e-book file: a new upload brings its storage key; an untouched one keeps what's saved; a cleared one goes.
  const existing = id ? (await db.from("books").select("file_key, file_name, file_size").eq("id", id).maybeSingle()).data : null;
  if (id && !existing) return { error: "That book no longer exists." };
  const newKey = str(fd, "file_key", 300);
  if (newKey && !/^books\/[a-z0-9][a-z0-9.-]*$/i.test(newKey)) return { error: "That file didn't upload properly. Try again." };
  // The cover is a link sent by the browser, so it must point at an image in our own covers folder. A cover that is
  // already saved is accepted as it is, so books keep saving even if it was set another way.
  const cover = str(fd, "cover", 600);
  const savedCover = cover && id ? (await db.from("books").select("cover_url").eq("id", id).maybeSingle()).data?.cover_url : null;
  if (cover && cover !== savedCover && !keyFromUrl(cover)?.startsWith("covers/")) return { error: "That cover didn't upload properly. Upload it again." };
  const kept = !newKey && str(fd, "file", 600) ? existing : null;
  const file = newKey ? { file_key: newKey, file_name: str(fd, "file_name", 200) || null, file_size: Math.min(Math.max(Math.floor(Number(str(fd, "file_size", 20))) || 0, 0), 300 * 1024 * 1024) || null } : (kept ?? { file_key: null, file_name: null, file_size: null });

  if (digital && !file.file_key) return { error: "Upload the e-book file (PDF or EPUB), or switch the e-book off." };
  if (digital && !(digitalPrice > 0)) return { error: "Enter the e-book price in Canadian dollars." };
  if (print && !(printPrice > 0)) return { error: "Enter the printed copy price in Canadian dollars." };

  const row = {
    title,
    slug,
    subtitle: str(fd, "subtitle", 200) || null,
    author: str(fd, "author", 120) || null,
    description: str(fd, "description", 3000) || null,
    cover_url: cover || null,
    status: fd.get("published") === "on" ? "published" : "draft",
    featured: fd.get("featured") === "on",
    digital_enabled: digital,
    digital_price_minor: digitalPrice,
    ...file,
    print_enabled: print,
    print_price_minor: printPrice,
    signed_enabled: print && signedPrice > 0,
    signed_price_minor: print ? signedPrice : 0,
    stock,
    pages,
    isbn: str(fd, "isbn", 30) || null,
    language: str(fd, "language", 40) || null,
    publisher: str(fd, "publisher", 120) || null,
    published_on: publishedOn || null,
  };
  const res = id ? await db.from("books").update(row).eq("id", id).select("id").single() : await db.from("books").insert(row).select("id").single();
  if (res.error) return { error: res.error.code === "23505" ? `Another book already uses the web address "${slug}". Change it and save again.` : "Couldn't save the book." };
  // A replaced or removed file is taken out of storage.
  if (existing?.file_key && existing.file_key !== file.file_key) await deleteObject(existing.file_key);
  await audit(admin.id, id ? "book.update" : "book.create", { type: "book", id: res.data.id }, { title });
  if (!id) redirect(`/admin/books/${res.data.id}?created=1`);
  refresh();
  return { ok: "Book saved." };
}

// Books nobody has bought can be deleted. Bought ones stay (buyers still download them) and are unpublished instead.
export async function deleteBook(id: string): Promise<{ error?: string }> {
  const { admin, db } = await requireAdmin("books");
  if (!UUID.test(id)) return { error: "Couldn't delete the book." };
  const { count } = await db.from("payments").select("id", { count: "exact", head: true }).eq("book_id", id).eq("status", "success");
  if (count) return { error: "People have bought this book, so it stays for their downloads and your records. Set it to draft to take it off the site." };
  const { data: book } = await db.from("books").select("file_key").eq("id", id).maybeSingle();
  const { error } = await db.from("books").delete().eq("id", id);
  if (error) return { error: "Couldn't delete the book." };
  await deleteObject(book?.file_key ?? null);
  await audit(admin.id, "book.delete", { type: "book", id });
  redirect("/admin/books");
}

// Printed orders: move an order along (preparing, sent, delivered) and save its tracking note. Marking it sent
// emails the buyer once.
export async function updateBookOrder(_prev: FormState, fd: FormData): Promise<FormState> {
  const { admin, db } = await requireAdmin("books");
  const id = str(fd, "id", 40);
  const fulfillment = (["unfulfilled", "shipped", "delivered"] as const).find((v) => v === fd.get("fulfillment"));
  if (!UUID.test(id) || !fulfillment) return { error: "Couldn't update the order." };
  const { data: order } = await db.from("orders").select("fulfillment, shipped_at, status").eq("id", id).maybeSingle();
  if (!order || order.status !== "success" || order.fulfillment === "none") return { error: "That order has nothing to deliver." };
  const firstShipment = fulfillment !== "unfulfilled" && !order.shipped_at;
  const { error } = await db
    .from("orders")
    .update({ fulfillment, tracking: str(fd, "tracking", 200) || null, ...(firstShipment ? { shipped_at: new Date().toISOString() } : {}) })
    .eq("id", id);
  if (error) return { error: "Couldn't update the order." };
  if (firstShipment && fulfillment === "shipped") after(() => emailBookShipped(id));
  await audit(admin.id, "book_order.update", { type: "order", id }, { fulfillment });
  refresh();
  return { ok: firstShipment && fulfillment === "shipped" ? "Saved. The buyer has been emailed." : "Saved." };
}

// Delivery fees: one fee per country. Country "*" is the fee for everywhere not listed.
export async function saveShippingRate(_prev: FormState, fd: FormData): Promise<FormState> {
  const { admin, db } = await requireAdmin("books");
  const country = str(fd, "country", 60);
  const feeText = str(fd, "fee", 20);
  if (!country) return { error: "Choose a country." };
  if (feeText === "") return { error: "Enter the delivery fee in Canadian dollars. Use 0 for free delivery." };
  // Free delivery is 0; anything else has to be a sensible amount (up to the same ceiling as prices).
  const fee = toMinor(feeText);
  if (!Number.isFinite(fee) || fee < 0 || fee > MAX_PRICE_MINOR) return { error: "Enter a delivery fee of 0 or more, up to $50,000." };
  const { error } = await db.from("shipping_rates").upsert({ country, fee_minor: fee }, { onConflict: "country" });
  if (error) return { error: "Couldn't save the fee." };
  await audit(admin.id, "shipping_rate.save", undefined, { country });
  refresh();
  return { ok: `Saved the fee for ${country === "*" ? "everywhere else" : country}.` };
}

export async function deleteShippingRate(id: string) {
  const { admin, db } = await requireAdmin("books");
  if (!UUID.test(id)) return;
  await db.from("shipping_rates").delete().eq("id", id);
  await audit(admin.id, "shipping_rate.delete", undefined, { id });
  refresh();
}
