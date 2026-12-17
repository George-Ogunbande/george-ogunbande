import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BookOpen, GraduationCap } from "lucide-react";
import { PageHero } from "../PageBits";
import { FrameworkCards } from "../FrameworkCards";
import { mail } from "../content";
import { Rich, plain } from "@/components/Rich";
import { pageContent } from "@/lib/site-content/server";
import { WaitlistForm } from "../WaitlistForm";
import { JsonLd, book } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const c = await pageContent("books");
  return { title: c.t("metaTitle"), description: c.t("metaDescription"), alternates: { canonical: "/books" } };
}

// George's books, in the preview order: Small Money Big Brand, its six frameworks, Tales, free courses, bulk orders.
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
            <Link href="/free-chapter" className="gx-btn gx-ab-ghost">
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
          <p className="gx-pg-price">
            <b>{c.t("smbbPrice")}</b>
            <span>{c.t("smbbPriceNote")}</span>
          </p>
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
          <Link href="/free-chapter" className="gx-pg-chapter">
            {c.t("smbbCta3")} <ArrowUpRight size={14} />
          </Link>
        </div>
      </section>

      {/* Inside the book: the six framework cards */}
      <section className="gx-sec">
        <div className="gx-fw">
          <div className="gx-fw-head">
            <p className="gx-eyebrow">{c.t("fwEyebrow")}</p>
            <h2>
              <Rich text={c.t("fwTitle")} />
            </h2>
            <p>{c.t("fwText")}</p>
          </div>
          <FrameworkCards items={shared.i("frameworks").map((f) => ({ name: f.name, title: f.title, text: f.text }))} />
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

      {/* Free courses */}
      <section className="gx-sec">
        <div className="gx-head">
          <div>
            <p className="gx-eyebrow">{c.t("learnEyebrow")}</p>
            <h2>
              <Rich text={c.t("learnTitle")} />
            </h2>
          </div>
          <p className="gx-aside">{c.t("learnAside")}</p>
        </div>
        <div className="gx-cs">
          {c.i("learn").map((l, i) => (
            <Link key={i} href={l.href || "/courses"} className="gx-cs-card">
              <div className="gx-cs-top">
                <span className="gx-cs-icon" aria-hidden="true">
                  <GraduationCap size={20} />
                </span>
                <span className="gx-cs-tag">
                  {String(i + 1).padStart(2, "0")} / {l.tag}
                </span>
              </div>
              <h3>{l.title}</h3>
              <p>{l.text}</p>
              <span className="gx-pg-course-link">
                {c.t("learnButton")} <ArrowUpRight size={15} />
              </span>
            </Link>
          ))}
        </div>
      </section>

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

    </div>
  );
}
