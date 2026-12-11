import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowUpRight, BookOpen } from "lucide-react";
import { BookGrid } from "@/components/market/BookGrid";
import { getBooks } from "@/lib/data/books";
import { ClosingCta, FaqSection, PageHero } from "../PageBits";
import { mail } from "../content";
import { Rich, plain } from "@/components/Rich";
import { pageContent } from "@/lib/site-content/server";
import { WaitlistForm } from "../WaitlistForm";
import { JsonLd, book } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const c = await pageContent("books");
  return { title: c.t("metaTitle"), description: c.t("metaDescription"), alternates: { canonical: "/books" } };
}

// George's books: the two titles up top, then every published book from Admin > Books in the bookshop grid.
export default async function BooksPage() {
  const [c, shared] = await Promise.all([pageContent("books"), pageContent("shared")]);
  return (
    <div className="gx-home gx-ab">
      <JsonLd
        data={[
          book({ name: "Small Money Big Brand", description: plain(c.t("smbbBody")), image: "/author/cover-smbb.jpg", path: "/books" }),
          book({ name: "Tales Told by an Idiot", description: "Sixteen business mistakes and the lessons they leave behind.", image: "/author/cover-tales.jpg", path: "/books#tales" }),
        ]}
      />
      <PageHero
        eyebrow={c.t("heroEyebrow")}
        title={<Rich text={c.t("heroTitle")} />}
        lead={<Rich text={c.t("heroLead")} />}
        actions={
          <>
            <Link href="/books/small-money-big-brand" className="gx-btn gx-btn-gold">
              {c.t("heroCta1")} <ArrowUpRight size={15} />
            </Link>
            <Link href="/#free-chapter" className="gx-btn gx-ab-ghost">
              {c.t("heroCta2")}
            </Link>
          </>
        }
        aside={
          <div className="gx-pg-covers">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/author/cover-smbb.jpg" alt="Small Money Big Brand book cover" fetchPriority="high" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/author/cover-tales.jpg" alt="Tales Told by an Idiot book cover" />
          </div>
        }
      />

      {/* Small Money Big Brand */}
      <section className="gx-sec gx-pg-book">
        <div className="gx-pg-book-photo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/author/smbb-hand.webp" alt="A hand holding a copy of Small Money Big Brand" loading="lazy" />
        </div>
        <div className="gx-pg-book-copy">
          <p className="gx-eyebrow">{c.t("smbbEyebrow")}</p>
          <h2>
            <Rich text={c.t("smbbTitle")} />
          </h2>
          <p>{c.t("smbbBody")}</p>
          <ol className="gx-pg-fw">
            {shared.i("frameworks").map((f, i) => (
              <li key={i}>
                <b>{f.name}</b>
                <span>{f.title}</span>
              </li>
            ))}
          </ol>
          <div className="gx-ab-actions">
            <Link href="/books/small-money-big-brand" className="gx-btn gx-btn-navy">
              {c.t("smbbCta1")} <ArrowUpRight size={15} />
            </Link>
            {c.t("amazonUrl") && (
              <a href={c.t("amazonUrl")} target="_blank" rel="noopener noreferrer" className="gx-btn gx-cta-ghost">
                {c.t("smbbCta2")}
              </a>
            )}
          </div>
        </div>
      </section>

      {/* Tales Told by an Idiot */}
      <section className="gx-sec gx-pg-book is-flip" id="tales">
        <div className="gx-pg-book-photo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/author/tales-hand.webp" alt="A hand pulling Tales Told by an Idiot from a bookshelf" loading="lazy" />
        </div>
        <div className="gx-pg-book-copy">
          <p className="gx-eyebrow">{c.t("talesEyebrow")}</p>
          <h2>
            <Rich text={c.t("talesTitle")} />
          </h2>
          <p>{c.t("talesBody")}</p>
          <WaitlistForm list="book:tales" done={c.t("talesDone")} />
        </div>
      </section>

      {/* Bookshop: only shown once Admin > Books has a published book */}
      <Suspense fallback={null}>
        <Bookshop />
      </Suspense>

      {/* Bulk orders */}
      <section className="gx-sec gx-pg-tight">
        <div className="gx-pg-bulk">
          <span className="gx-pg-bulk-icon" aria-hidden="true">
            <BookOpen size={22} />
          </span>
          <div>
            <h3>{c.t("bulkTitle")}</h3>
            <p>{c.t("bulkText")}</p>
          </div>
          <a href={mail("Bulk book order")} className="gx-btn gx-btn-gold">
            {c.t("bulkButton")} <ArrowUpRight size={15} />
          </a>
        </div>
      </section>

      <FaqSection items={c.i("faq")} intro={c.t("faqIntro")} />

      <ClosingCta />
    </div>
  );
}

async function Bookshop() {
  await connection();
  const [books, c] = await Promise.all([getBooks(), pageContent("books")]);
  if (!books.length) return null;
  return (
    <section className="gx-sec gx-pg-shop" id="shop">
      <div className="gx-head">
        <div>
          <p className="gx-eyebrow">{c.t("shopEyebrow")}</p>
          <h2>
            <Rich text={c.t("shopTitle")} />
          </h2>
        </div>
        <p className="gx-aside">{c.t("shopAside")}</p>
      </div>
      <BookGrid books={books} />
    </section>
  );
}
