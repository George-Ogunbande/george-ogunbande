import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, BookOpen, ListChecks } from "lucide-react";
import { FreeChapterForm } from "./FreeChapterForm";
import { ScrollFillText } from "./ScrollFillText";
import { CountUp, InView } from "./InView";
import { FrameworkCards } from "./FrameworkCards";
import { TalkBands } from "./TalkBands";
import { BookTabs } from "./BookTabs";
import { HomeBooking } from "./HomeBooking";
import { JsonLd, person } from "@/lib/seo";
import { ClosingCta, ConsultingCards, FaqSection } from "./PageBits";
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
  const ideas = c.i("ideas");
  const idea = (n: number) => ideas[n] ?? { tag: "", title: "", text: "", art: "" };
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
                <Link href="/client-engine" className="gx-btn gx-btn-gold">
                  {c.t("heroCta1")}
                </Link>
                <Link href="/books" className="gx-btn gx-ab-ghost">
                  {c.t("heroCta2")}
                </Link>
              </div>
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
      {/* My story */}
      <section className="gx-story" id="work">
        <div className="gx-story-top">
          <h2>{c.t("storyTitle")}</h2>
          <div className="gx-story-right">
            <ScrollFillText paragraphs={c.l("storyParas")} />
          </div>
        </div>
        <InView className="gx-story-cards">
          <div className="gx-story-card is-dark">
            <span>{c.t("stat1Label")}</span>
            <CountUp to={Number(c.t("stat1Count")) || 0} />
            <p>
              <Rich text={c.t("stat1Text")} />
            </p>
          </div>
          <div className="gx-story-card">
            <span>{c.t("stat2Label")}</span>
            <CountUp to={Number(c.t("stat2Count")) || 0} />
            <p>
              <Rich text={c.t("stat2Text")} />
            </p>
          </div>
        </InView>
      </section>

      {/* Books */}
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

        <div className="gx-fw">
          <div className="gx-fw-head">
            <Eyebrow>{c.t("fwEyebrow")}</Eyebrow>
            <h2>
              <Rich text={c.t("fwTitle")} />
            </h2>
            <p>{c.t("fwText")}</p>
          </div>
          <FrameworkCards items={shared.i("frameworks").map((f) => ({ name: f.name, title: f.title, text: f.text }))} />
        </div>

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
            <Paras text={c.t("meetBody")} />
            <Link href="/about" className="gx-btn gx-btn-navy gx-meet-btn">
              {c.t("meetButton")} <ArrowUpRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Consulting */}
      <section className="gx-sec" id="consulting">
        <div className="gx-head">
          <div>
            <Eyebrow>{c.t("csEyebrow")}</Eyebrow>
            <h2>
              <Rich text={c.t("csTitle")} />
            </h2>
          </div>
          <div className="gx-aside">
            <Paras text={c.t("csAside")} />
            <Link href="/book" className="gx-btn gx-btn-navy">
              {c.t("csButton")} <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
        <ConsultingCards />
        <HomeBooking />
      </section>

      {/* Speaking */}
      <section className="gx-band is-navy" id="speaking">
        <div className="gx-sec">
          <div className="gx-head">
            <div>
              <Eyebrow light>{c.t("spEyebrow")}</Eyebrow>
              <h2>
                <Rich text={c.t("spTitle")} />
              </h2>
            </div>
            <p className="gx-aside">{c.t("spAside")}</p>
          </div>
          <TalkBands talks={shared.i("talks").map((t) => [t.title, t.who, t.text])} />
        </div>
      </section>

      {/* Free chapter */}
      <section className="gx-band is-navy" id="free-chapter">
        <div className="gx-sec gx-chapter">
          <div className="gx-chapter-art">
            <div className="gx-chapter-cover">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/author/cover-smbb.jpg" alt="Small Money Big Brand by George Ogunbande" loading="lazy" />
              <span className="gx-chapter-stamp">
                Think.
                <br />
                Solve.
                <br />
                Act.
              </span>
            </div>
            <ul className="gx-chapter-tags">
              {c.l("chTags").map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
          <div className="gx-chapter-copy">
            <Eyebrow light>{c.t("chEyebrow")}</Eyebrow>
            <h2>
              <Rich text={c.t("chTitle")} />
            </h2>
            <p className="gx-lead">
              <Rich text={c.t("chLead")} />
            </p>
            <ul className="gx-chapter-list">
              {c.i("chItems").map((it, i) => (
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

      {/* Insights */}
      <section className="gx-sec" id="insights">
        <div className="gx-head">
          <div>
            <Eyebrow>{c.t("insEyebrow")}</Eyebrow>
            <h2>
              <Rich text={c.t("insTitle")} />
            </h2>
          </div>
          <div className="gx-aside gx-ins-aside">
            <p>{c.t("insAside")}</p>
            <Link href="/free-chapter" className="gx-btn gx-btn-navy">
              {c.t("insButton")} <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
        <div className="gx-ins">
          <div className="gx-ins-card is-feature">
            <div className="gx-idea-art is-stone">
              <span>
                <Rich text={idea(0).art} />
              </span>
              <i>01</i>
            </div>
            <div className="gx-ins-body">
              <span className="gx-ins-tag">{idea(0).tag}</span>
              <h3>{idea(0).title}</h3>
              <p>{idea(0).text}</p>
            </div>
          </div>
          <div className="gx-ins-side">
            <div className="gx-ins-card">
              <div className="gx-idea-art is-green">
                <svg viewBox="0 0 200 80" aria-hidden="true">
                  <circle cx="70" cy="40" r="30" />
                  <circle cx="100" cy="40" r="30" className="is-fill" />
                  <circle cx="130" cy="40" r="30" />
                </svg>
                <small>
                  <Rich text={idea(1).art} />
                </small>
              </div>
              <div className="gx-ins-body">
                <span className="gx-ins-tag">{idea(1).tag}</span>
                <h3>{idea(1).title}</h3>
                <p>{idea(1).text}</p>
              </div>
            </div>
            <div className="gx-ins-card">
              <div className="gx-idea-art is-navy">
                <svg viewBox="0 0 200 110" aria-hidden="true">
                  <circle cx="100" cy="62" r="44" />
                  <circle cx="108" cy="58" r="44" />
                  <circle cx="116" cy="54" r="44" />
                </svg>
                <small>
                  <Rich text={idea(2).art} />
                </small>
              </div>
              <div className="gx-ins-body">
                <span className="gx-ins-tag">{idea(2).tag}</span>
                <h3>{idea(2).title}</h3>
                <p>{idea(2).text}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <FaqSection items={c.i("faq")} intro={c.t("faqIntro")} />

      {/* Closing call to action */}
      <ClosingCta />
    </div>
  );
}
