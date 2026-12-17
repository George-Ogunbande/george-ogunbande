import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Briefcase, GraduationCap, Landmark, Users } from "lucide-react";
import { ClosingCta } from "../PageBits";
import { Paras, Rich } from "@/components/Rich";
import { pageContent } from "@/lib/site-content/server";

const EXP_ICONS = [Briefcase, Users, Landmark];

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
            <div className="gx-ab-lead">
              <Paras text={c.t("heroLead")} />
            </div>
            <div className="gx-ab-actions">
              <Link href="/work-with-me" className="gx-btn gx-btn-gold">
                {c.t("heroCta1")} <ArrowUpRight size={15} />
              </Link>
              {c.t("heroCta2") && (
                <Link href="/books" className="gx-btn gx-ab-ghost">
                  {c.t("heroCta2")}
                </Link>
              )}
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

      {/* Author and founder */}
      <section className="gx-sec">
        <div className="gx-head">
          <div>
            <p className="gx-eyebrow">{c.t("afEyebrow")}</p>
            <h2>
              <Rich text={c.t("afTitle")} />
            </h2>
          </div>
          <p className="gx-aside">{c.t("afAside")}</p>
        </div>
        <div className="gx-ab-mv gx-ab-af">
          <div className="gx-ab-mv-card">
            <p className="gx-eyebrow">{c.t("authorEyebrow")}</p>
            <h2>{c.t("authorTitle")}</h2>
            <p>{c.t("authorText")}</p>
            <Link href="/books" className="gx-btn gx-btn-navy">
              <BookOpen size={15} /> {c.t("authorButton")}
            </Link>
          </div>
          <div className="gx-ab-mv-card is-dark">
            <p className="gx-eyebrow is-light">{c.t("founderEyebrow")}</p>
            <h2>{c.t("founderTitle")}</h2>
            <p>{c.t("founderText")}</p>
          </div>
        </div>
      </section>

      {/* Experience and education */}
      <section className="gx-sec">
        <div className="gx-head">
          <div>
            <p className="gx-eyebrow">{c.t("exEyebrow")}</p>
            <h2>
              <Rich text={c.t("exTitle")} />
            </h2>
          </div>
          <p className="gx-aside">{c.t("exAside")}</p>
        </div>
        <div className="gx-cs">
          {c.i("experience").map((e, i) => {
            const Icon = EXP_ICONS[i % EXP_ICONS.length];
            return (
              <div key={i} className="gx-cs-card">
                <div className="gx-cs-top">
                  <span className="gx-cs-icon" aria-hidden="true">
                    <Icon size={20} />
                  </span>
                  <span className="gx-cs-tag">{e.tag}</span>
                </div>
                <h3>{e.title}</h3>
                <p>{e.text}</p>
              </div>
            );
          })}
        </div>
        <ul className="gx-ab-creds">
          {c.i("credentials").map((cr, i) => (
            <li key={i}>
              <span aria-hidden="true">
                <GraduationCap size={18} />
              </span>
              <div>
                <b>{cr.title}</b>
                {cr.text}
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* Principles */}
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
          <ol className="gx-ab-steps gx-ce-steps">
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
      <ClosingCta
        content={{ eyebrow: c.t("endEyebrow"), title: c.t("endTitle"), text: c.t("endText") }}
        primary={{ label: c.t("endButton"), href: "/work-with-me" }}
        secondary={null}
      />
    </div>
  );
}
