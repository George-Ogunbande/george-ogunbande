"use client";
import { useActionState, useState, useTransition } from "react";
import { useFormStatus } from "react-dom";
import { Trash2 } from "lucide-react";
import { alertDialog, confirmDialog } from "@/components/dash/dialogs";
import { Uploader } from "@/components/dash/Uploader";
import type { FormState } from "@/lib/form-state";
import { slugify } from "@/lib/format";
import { deleteBook, saveBook } from "./actions";

export type BookFormValue = {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  author: string | null;
  description: string | null;
  cover_url: string | null;
  status: string;
  featured: boolean;
  digital_enabled: boolean;
  digital_price_minor: number;
  file_name: string | null;
  print_enabled: boolean;
  print_price_minor: number;
  signed_enabled: boolean;
  signed_price_minor: number;
  stock: number | null;
  pages: number | null;
  isbn: string | null;
  language: string | null;
  publisher: string | null;
  published_on: string | null;
};

// Long enough for a proper description, short enough to read on the book page. Also enforced in saveBook.
const DESCRIPTION_MAX = 3000;

const dollars = (minor: number) => (minor ? String(minor / 100) : "");

// The book editor in Admin > Books: details, cover, the e-book and printed editions, and whether it's on the site.
export function BookForm({ book, defaultAuthor }: { book: BookFormValue | null; defaultAuthor: string }) {
  const [state, action] = useActionState<FormState, FormData>(saveBook, null);
  const [title, setTitle] = useState(book?.title ?? "");
  const [slug, setSlug] = useState(book?.slug ?? "");
  const [digital, setDigital] = useState(book?.digital_enabled ?? false);
  const [print, setPrint] = useState(book?.print_enabled ?? false);
  const [description, setDescription] = useState(book?.description ?? "");

  return (
    <form action={action} className="et-cp-form">
      {book && <input type="hidden" name="id" value={book.id} />}
      <div className="et-cp-main">
        <section className="et-card et-card-pad et-cp-sec">
          <h2>About the book</h2>
          <div className="et-field">
            <label htmlFor="bk-title">Title</label>
            <input id="bk-title" name="title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={160} required />
          </div>
          <div className="et-field">
            <label htmlFor="bk-subtitle">Subtitle</label>
            <input id="bk-subtitle" name="subtitle" defaultValue={book?.subtitle ?? ""} maxLength={200} />
          </div>
          <div className="et-form-grid">
            <div className="et-field">
              <label htmlFor="bk-author">Author</label>
              <input id="bk-author" name="author" defaultValue={book ? (book.author ?? "") : defaultAuthor} maxLength={120} />
            </div>
            <div className="et-field">
              <label htmlFor="bk-slug">Web address</label>
              <input id="bk-slug" name="slug" value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))} maxLength={80} placeholder={slugify(title) || "book-title"} />
              <small>/books/{slug || slugify(title) || "book-title"}</small>
            </div>
          </div>
          <div className="et-field">
            <label htmlFor="bk-desc">Description</label>
            <textarea id="bk-desc" name="description" rows={9} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={DESCRIPTION_MAX} placeholder="Start with the one sentence you want in search results. Then say what the book is about and who it's for. Leave an empty line between paragraphs." />
            <small>
              {description.length.toLocaleString("en-US")} / {DESCRIPTION_MAX.toLocaleString("en-US")} characters. About 150 to 300 words works best.
            </small>
          </div>
        </section>

        <section className="et-card et-card-pad et-cp-sec">
          <label className="et-cp-switch">
            <input type="checkbox" className="et-toggle" name="digital_enabled" checked={digital} onChange={(e) => setDigital(e.target.checked)} />
            <span>
              <b>Sell as an e-book</b>
              <small>Buyers download the file from their account straight after paying.</small>
            </span>
          </label>
          <div className="et-book-edit" hidden={!digital}>
            <div className="et-field">
              <label htmlFor="bk-dprice">E-book price (CAD)</label>
              <div className="et-cp-affix">
                <span>$</span>
                <input id="bk-dprice" name="digital_price" inputMode="decimal" defaultValue={dollars(book?.digital_price_minor ?? 0)} placeholder="14.99" />
              </div>
            </div>
            <div className="et-field">
              <label>E-book file</label>
              <Uploader name="file" kind="book" defaultUrl={book?.file_name ?? ""} label="Click or drop the PDF or EPUB" />
              <small>PDF or EPUB, up to 300 MB. Only people who bought it can download it.</small>
            </div>
          </div>
        </section>

        <section className="et-card et-card-pad et-cp-sec">
          <label className="et-cp-switch">
            <input type="checkbox" className="et-toggle" name="print_enabled" checked={print} onChange={(e) => setPrint(e.target.checked)} />
            <span>
              <b>Sell printed copies</b>
              <small>Buyers give a delivery address at checkout. Orders to send appear under Printed orders.</small>
            </span>
          </label>
          <div className="et-form-grid" hidden={!print}>
            <div className="et-field">
              <label htmlFor="bk-pprice">Printed copy price (CAD)</label>
              <div className="et-cp-affix">
                <span>$</span>
                <input id="bk-pprice" name="print_price" inputMode="decimal" defaultValue={dollars(book?.print_price_minor ?? 0)} placeholder="24.99" />
              </div>
              <small>Delivery is charged on top, from Delivery fees. Pickup in Edmonton is free.</small>
            </div>
            <div className="et-field">
              <label htmlFor="bk-sprice">Signed paperback price (CAD)</label>
              <div className="et-cp-affix">
                <span>$</span>
                <input id="bk-sprice" name="signed_price" inputMode="decimal" defaultValue={dollars(book?.signed_price_minor ?? 0)} placeholder="29.99" />
              </div>
              <small>Leave empty to not offer signed copies. Uses the same stock as paperbacks.</small>
            </div>
            <div className="et-field">
              <label htmlFor="bk-stock">Copies in stock</label>
              <input id="bk-stock" name="stock" inputMode="numeric" defaultValue={book?.stock ?? ""} placeholder="Not counted" />
              <small>Goes down with each sale and stops sales at 0. Leave empty if you don&apos;t count copies.</small>
            </div>
          </div>
        </section>

        <section className="et-card et-card-pad et-cp-sec">
          <h2>Details</h2>
          <div className="et-form-grid">
            <div className="et-field">
              <label htmlFor="bk-pages">Pages</label>
              <input id="bk-pages" name="pages" inputMode="numeric" defaultValue={book?.pages ?? ""} />
            </div>
            <div className="et-field">
              <label htmlFor="bk-lang">Language</label>
              <input id="bk-lang" name="language" defaultValue={book?.language ?? "English"} maxLength={40} />
            </div>
            <div className="et-field">
              <label htmlFor="bk-publisher">Publisher</label>
              <input id="bk-publisher" name="publisher" defaultValue={book?.publisher ?? ""} maxLength={120} />
            </div>
            <div className="et-field">
              <label htmlFor="bk-date">Publication date</label>
              <input id="bk-date" name="published_on" type="date" defaultValue={book?.published_on ?? ""} />
            </div>
            <div className="et-field">
              <label htmlFor="bk-isbn">ISBN</label>
              <input id="bk-isbn" name="isbn" defaultValue={book?.isbn ?? ""} maxLength={30} />
            </div>
          </div>
        </section>
      </div>

      <aside className="et-cp-side">
        <section className="et-card et-card-pad et-cp-sec">
          <h2>Cover</h2>
          <Uploader name="cover" kind="cover" defaultUrl={book?.cover_url ?? ""} label="Click or drop the cover image" />
          <small className="et-muted">A portrait image works best (2:3, for example 1200 x 1800).</small>
        </section>
        <section className="et-card et-card-pad et-cp-publish">
          <label className="et-cp-switch">
            <input type="checkbox" className="et-toggle" name="published" defaultChecked={book?.status === "published"} />
            <span>
              <b>Published</b>
              <small>Show the book on the site. Off keeps it as a draft.</small>
            </span>
          </label>
          <label className="et-cp-switch">
            <input type="checkbox" className="et-toggle" name="featured" defaultChecked={book?.featured ?? false} />
            <span>
              <b>Featured</b>
              <small>Show it first, and on the home page.</small>
            </span>
          </label>
          {state?.error && <p className="et-flash et-flash-err">{state.error}</p>}
          {state?.ok && <p className="et-flash et-flash-ok">{state.ok}</p>}
          <Save isNew={!book} />
          {book && <Delete id={book.id} title={book.title} />}
        </section>
      </aside>
    </form>
  );
}

function Save({ isNew }: { isNew: boolean }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="et-btn et-btn-primary" disabled={pending}>
      {pending ? "Saving…" : isNew ? "Create book" : "Save changes"}
    </button>
  );
}

function Delete({ id, title }: { id: string; title: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      className="et-btn et-btn-ghost et-btn-danger-text"
      disabled={pending}
      onClick={async () => {
        if (!(await confirmDialog({ title: `Delete "${title}"?`, body: "The book and its e-book file are removed for good.", confirmLabel: "Delete book", danger: true }))) return;
        start(async () => {
          const res = await deleteBook(id);
          if (res?.error) await alertDialog({ title: "Couldn't delete it", body: res.error });
        });
      }}
    >
      <Trash2 size={15} /> Delete book
    </button>
  );
}
