import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Briefcase, Mic, Users } from "lucide-react";
import { ClosingCta } from "../PageBits";
import { Paras, Rich } from "@/components/Rich";
import { pageContent } from "@/lib/site-content/server";

const WORK_ICONS = [BookOpen, Briefcase, Users, Mic];

export async function generateMetadata(): Promise<Metadata> {
  const c = await pageContent("about");
  return { title: { absolute: c.t("metaTitle") }, description: c.t("metaDescription"), alternates: { canonical: "/about" } };
}




export default async function AboutPage() {
  const c = await pageContent("about");
  return (
    <div className="gx-home gx-ab">
      {/* Hero */}
      <section className="gx-ab-hero">
        <div className="gx-ab-hero-card">
          <div className="gx-ab-hero-copy">
            <p className="gx-eyebrow is-light">{c.t("heroEyebrow")}</p>
            <h1>
              <Rich text={c.t("heroTitle")} />
            </h1>
            <p className="gx-ab-lead">
              <Rich text={c.t("heroLead")} />
            </p>
            <div className="gx-ab-actions">
              <Link href="/book" className="gx-btn gx-btn-gold">
                {c.t("heroCta1")} <ArrowUpRight size={15} />
              </Link>
              <Link href="/books" className="gx-btn gx-ab-ghost">
                {c.t("heroCta2")}
              </Link>
            </div>
          </div>
          <div className="gx-ab-hero-photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/author/george-portrait.jpg" alt="George Ogunbande seated in an armchair" fetchPriority="high" />
          </div>
        </div>
      </section>

      {/* Story */}
      <section className="gx-sec gx-ab-story">
        <div className="gx-ab-story-photo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/author/george-office.webp" alt="George Ogunbande at his desk" loading="lazy" />
        </div>
        <div className="gx-ab-story-copy">
          <p className="gx-eyebrow">{c.t("storyEyebrow")}</p>
          <h2>
            <Rich text={c.t("storyTitle")} />
          </h2>
          <Paras text={c.t("storyBody")} />
          {c.t("storyQuote") && <blockquote>{c.t("storyQuote")}</blockquote>}
        </div>
      </section>

      {/* Mission and vision */}
      <section className="gx-sec gx-ab-mv">
        <div className="gx-ab-mv-card">
          <p className="gx-eyebrow">{c.t("missionEyebrow")}</p>
          <h2>
            <Rich text={c.t("missionTitle")} />
          </h2>
          <p>{c.t("missionText")}</p>
        </div>
        <div className="gx-ab-mv-card is-dark">
          <p className="gx-eyebrow is-light">{c.t("visionEyebrow")}</p>
          <h2>
            <Rich text={c.t("visionTitle")} />
          </h2>
          <p>{c.t("visionText")}</p>
        </div>
      </section>

      {/* Values */}
      <section className="gx-sec gx-ab-values">
        <div className="gx-head">
          <div>
            <p className="gx-eyebrow">{c.t("valuesEyebrow")}</p>
            <h2>
              <Rich text={c.t("valuesTitle")} />
            </h2>
          </div>
          <p className="gx-aside">{c.t("valuesAside")}</p>
        </div>
        <div className="gx-ab-values-grid">
          {c.i("values").map((v, i) => (
            <div key={i} className="gx-ab-value">
              <div className="gx-ab-value-top">
                <span>{String(i + 1).padStart(2, "0")}</span>
                <i className={`is-q${(i % 4) + 1}`} aria-hidden="true">
                  <b />
                  <b />
                  <b />
                  <b />
                </i>
              </div>
              <h3>{v.title}</h3>
              <p>{v.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Work */}
      <section className="gx-sec gx-ab-work">
        <div className="gx-head">
          <div>
            <p className="gx-eyebrow">{c.t("workEyebrow")}</p>
            <h2>
              <Rich text={c.t("workTitle")} />
            </h2>
          </div>
          <p className="gx-aside">{c.t("workAside")}</p>
        </div>
        <div className="gx-ab-work-grid">
          {c.i("work").map(({ title, text, href, cta }, i) => {
            const Icon = WORK_ICONS[i % WORK_ICONS.length];
            return (
            <Link key={i} href={href || "/"} className="gx-ab-work-card">
              <span className="gx-ab-work-icon" aria-hidden="true">
                <Icon size={20} />
              </span>
              <h3>{title}</h3>
              <p>{text}</p>
              <span className="gx-ab-work-more">
                {cta} <ArrowUpRight size={15} />
              </span>
            </Link>
            );
          })}
        </div>
      </section>

      {/* Approach */}
      <section className="gx-ab-approach">
        <div className="gx-ab-approach-card">
          <div className="gx-head">
            <div>
              <p className="gx-eyebrow is-light">{c.t("stepsEyebrow")}</p>
              <h2>
                <Rich text={c.t("stepsTitle")} />
              </h2>
            </div>
            <p className="gx-aside">{c.t("stepsAside")}</p>
          </div>
          <ol className="gx-ab-steps">
            {c.i("steps").map((s, i) => (
              <li key={i}>
                <span className="gx-ab-step-dot" aria-hidden="true" />
                <div className="gx-ab-step-card">
                  <b>{String(i + 1).padStart(2, "0")}</b>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Closing call to action */}
      <ClosingCta />
    </div>
  );
}
