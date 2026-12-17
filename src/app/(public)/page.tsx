import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, BookOpen, Mic, TrendingUp } from "lucide-react";
import { ScrollFillText } from "./ScrollFillText";
import { InView } from "./InView";
import { FrameworkCards } from "./FrameworkCards";
import { BookTabs } from "./BookTabs";
import { JsonLd, person } from "@/lib/seo";
import { ClosingCta } from "./PageBits";
import { INSTAGRAM, LINKEDIN } from "./content";
import { Paras, Rich, plain } from "@/components/Rich";
import { pageContent } from "@/lib/site-content/server";

// George's home page, built from the approved design. Copy lives here; the bookshop itself is /books (Admin > Books).

export async function generateMetadata(): Promise<Metadata> {
  const c = await pageContent("home");
  return { title: { absolute: c.t("metaTitle") }, description: c.t("metaDescription"), alternates: { canonical: "/" } };
}

const external = (href: string) => /^https?:/i.test(href);

function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return <p className={`gx-eyebrow${light ? " is-light" : ""}`}>{children}</p>;
}

export default async function Home() {
  const [c, shared] = await Promise.all([pageContent("home"), pageContent("shared")]);
  return (
    <div className="gx-home">
      <JsonLd
        data={person({
          name: "George Ogunbande",
          description: plain(c.t("metaDescription")),
          image: "/author/cover-smbb.jpg",
          sameAs: [LINKEDIN, INSTAGRAM],
        })}
      />
      {/* Hero */}
      <section className="gx-hero" id="home">
        <div className="gx-hero-card">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="gx-hero-bg" src="/author/george-office.webp" alt="George Ogunbande at his desk" fetchPriority="high" />
          <div className="gx-hero-body">
            <div className="gx-hero-main">
              <h1>
                <Rich text={c.t("heroTitle")} />
              </h1>
            </div>
            <div className="gx-hero-side">
              <p className="gx-lead">
                <Rich text={c.t("heroLead")} />
              </p>
              <div className="gx-row">
                <Link href="/scorecard" className="gx-btn gx-btn-gold">
                  {c.t("heroCta1")}
                </Link>
                <Link href="/breakthrough" className="gx-btn gx-ab-ghost">
                  {c.t("heroCta2")}
                </Link>
              </div>
              <p className="gx-hero-note">{c.t("heroNote")}</p>
            </div>
          </div>
          <div className="gx-hero-foot">
            <a href="#work" aria-label="Scroll to explore">
              <ArrowDown size={18} aria-hidden="true" />
            </a>
            <span>Scroll to explore</span>
          </div>
        </div>
      </section>
      {/* Philosophy */}
      <section className="gx-story" id="work">
        <div className="gx-story-top gx-ph-top">
          <div>
            <Eyebrow>{c.t("phEyebrow")}</Eyebrow>
            <h2>{c.t("phTitle")}</h2>
          </div>
          <div className="gx-story-right">
            <ScrollFillText paragraphs={c.l("phParas")} />
          </div>
        </div>
        <InView className="gx-story-cards gx-ph-cards">
          {c.i("phCards").map((p, i) => (
            <div key={i} className={`gx-story-card${i === 0 ? " is-dark" : ""}`}>
              <span>{p.label}</span>
              <b>{p.word}</b>
              <p>{p.text}</p>
            </div>
          ))}
        </InView>
      </section>

      {/* Six frameworks */}
      <section className="gx-sec" id="frameworks">
        <div className="gx-fw">
          <div className="gx-fw-head">
            <Eyebrow>{c.t("fwEyebrow")}</Eyebrow>
            <h2>
              <Rich text={c.t("fwTitle")} />
            </h2>
            <p>{c.t("fwText")}</p>
          </div>
          <FrameworkCards items={shared.i("frameworks").map((f) => ({ name: f.name, title: f.title, text: f.text }))} />
          <div className="gx-fw-foot">
            <Link href={c.t("fwHref") || "/books"} className="gx-btn gx-btn-navy">
              {c.t("fwButton")} <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* Where I can help */}
      <section className="gx-sec" id="help">
        <div className="gx-head">
          <div>
            <Eyebrow>{c.t("helpEyebrow")}</Eyebrow>
            <h2>
              <Rich text={c.t("helpTitle")} />
            </h2>
          </div>
        </div>
        <div className="gx-cs">
          {c.i("help").map((h, i) => {
            const Icon = [TrendingUp, Mic, BookOpen][i % 3];
            return (
              <div key={i} className="gx-cs-card">
                <div className="gx-cs-top">
                  <span className="gx-cs-icon" aria-hidden="true">
                    <Icon size={20} />
                  </span>
                  <span className="gx-cs-tag">
                    {String(i + 1).padStart(2, "0")} / {h.tag}
                  </span>
                </div>
                <h3>{h.title}</h3>
                <p>{h.text}</p>
                <Link href={h.href || "/"} className="gx-btn gx-btn-navy gx-cs-btn">
                  {h.button} <ArrowUpRight size={15} />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* The Client Engine */}
      <section className="gx-ab-approach" id="client-engine">
        <div className="gx-ab-approach-card">
          <div className="gx-head">
            <div>
              <Eyebrow light>{c.t("ceEyebrow")}</Eyebrow>
              <h2>
                <Rich text={c.t("ceTitle")} />
              </h2>
            </div>
            <p className="gx-aside">{c.t("ceAside")}</p>
          </div>
          <ol className="gx-ab-steps gx-ce-steps">
            {c.i("ceSteps").map((st, i) => (
              <li key={i}>
                <span className="gx-ab-step-dot" aria-hidden="true" />
                <div className="gx-ab-step-card">
                  <b>{String(i + 1).padStart(2, "0")}</b>
                  <span className="gx-ce-tag">{st.tag}</span>
                  <h3>{st.title}</h3>
                  <p>{st.text}</p>
                  <Link href={st.href || "/client-engine"} className={`gx-btn ${i === 0 ? "gx-btn-gold" : "gx-ce-ghost"}`}>
                    {st.button} <ArrowUpRight size={15} />
                  </Link>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* My book */}
      <section className="gx-sec" id="books">
        <BookTabs
          books={c.i("books").map((b) => ({
            tab: b.tab,
            eyebrow: b.eyebrow,
            title: b.title,
            lead: b.lead,
            body: b.body,
            cover: b.cover,
            coverAlt: b.coverAlt,
            photo: true,
            primary: { label: b.primaryLabel, href: b.primaryHref || "/books", external: external(b.primaryHref) },
            links: [
              { label: b.link1Label, href: b.link1Href, external: external(b.link1Href) },
              { label: b.link2Label, href: b.link2Href, external: external(b.link2Href) },
            ].filter((l) => l.label && l.href),
          }))}
        />

      </section>

      {/* About */}
      <section className="gx-sec gx-meet" id="about">
        <div className="gx-meet-grid">
          <div className="gx-meet-photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/author/george-portrait.jpg" alt="George Ogunbande seated in an armchair" loading="lazy" />
          </div>
          <div className="gx-meet-copy">
            <h2>
              <span>{c.t("meetKicker")}</span>
              <b>{c.t("meetFirst")}</b>
              <b>{c.t("meetLast")}</b>
            </h2>
            <p className="gx-meet-title">
              <Rich text={c.t("meetTitle")} />
            </p>
            <Paras text={c.t("meetBody")} />
            <Link href="/about" className="gx-btn gx-btn-navy gx-meet-btn">
              {c.t("meetButton")} <ArrowUpRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Closing call to action */}
      <ClosingCta
        content={{ eyebrow: c.t("endEyebrow"), title: c.t("endTitle"), text: c.t("endText") }}
        primary={{ label: c.t("endButton"), href: "/scorecard" }}
        secondary={{ label: c.t("endButton2"), href: "/breakthrough" }}
      />
    </div>
  );
}
