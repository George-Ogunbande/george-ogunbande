import type { Metadata } from "next";
import { BookOpen, ListChecks } from "lucide-react";
import { FreeChapterForm } from "../FreeChapterForm";
import { Rich } from "@/components/Rich";
import { pageContent } from "@/lib/site-content/server";

export async function generateMetadata(): Promise<Metadata> {
  const c = await pageContent("freeChapter");
  return { title: c.t("metaTitle"), description: c.t("metaDescription"), alternates: { canonical: "/free-chapter" } };
}

export default async function FreeChapterPage() {
  const c = await pageContent("freeChapter");
  return (
    <div className="gx-home">
    <section className="gx-band is-navy">
      <div className="gx-sec gx-chapter">
        <div className="gx-chapter-art">
          <div className="gx-chapter-cover">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/author/cover-smbb.jpg" alt="Small Money Big Brand by George Ogunbande" />
          </div>
          <ul className="gx-chapter-tags">
            {c.l("tags").map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
        <div className="gx-chapter-copy">
          <p className="gx-eyebrow is-light">{c.t("eyebrow")}</p>
          <h1>
            <Rich text={c.t("title")} />
          </h1>
          <p className="gx-lead">
            <Rich text={c.t("lead")} />
          </p>
          <ul className="gx-chapter-list">
            {c.i("items").map((it, i) => (
              <li key={i}>
                <span>{i % 2 ? <ListChecks size={16} /> : <BookOpen size={16} />}</span>
                <div>
                  <b>{it.title}</b>
                  {it.text}
                </div>
              </li>
            ))}
          </ul>
          <FreeChapterForm />
        </div>
      </div>
    </section>
    </div>
  );
}
