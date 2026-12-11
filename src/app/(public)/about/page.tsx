import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, BookOpen, Briefcase, Mic, Users } from "lucide-react";
import { ClosingCta } from "../PageBits";

export const metadata: Metadata = {
  title: { absolute: "About George Ogunbande | Author, Speaker, Client Systems" },
  description:
    "Author, HR professional and business strategist. George helps founders and small business owners turn big ideas into clear decisions and practical next steps.",
  alternates: { canonical: "/about" },
};

const VALUES = [
  { title: "Start with the real problem", text: "Before any plan, get honest about what is actually in the way." },
  { title: "Bring people along", text: "A business moves at the speed of the people inside it. Strategy has to work for them too." },
  { title: "Make the next step practical", text: "Big ideas matter less than the move you can make on Monday morning." },
  { title: "Build to last", text: "Small budgets can still build brands, teams and systems that outlive the first push." },
];

const WORK = [
  { icon: BookOpen, title: "Author", text: "Small Money Big Brand and Tales Told by an Idiot: practical frameworks and honest lessons for building a business.", href: "/books", cta: "See the books" },
  { icon: Briefcase, title: "Founder & builder", text: "Building client systems and AI tools day to day, with the same decisions, trade-offs and team questions his readers face.", href: "/consulting", cta: "Consulting" },
  { icon: Users, title: "HR professional", text: "People strategy, performance and HR systems that help a growing team know its role and do its best work.", href: "/consulting", cta: "Business & HR help" },
  { icon: Mic, title: "Speaker", text: "Keynotes, panels and workshops on building on a small budget, execution, and people in the future of work.", href: "/speaking", cta: "Speaking topics" },
];

const STEPS = [
  { title: "Listen", text: "Understand the goals, constraints and the business as it really is." },
  { title: "Think", text: "Find the real problem underneath the symptoms before choosing a direction." },
  { title: "Solve", text: "Turn the options into one clear decision the team can get behind." },
  { title: "Act", text: "Make the next step practical, then review what changed and adjust." },
];

export default function AboutPage() {
  return (
    <div className="gx-home gx-ab">
      {/* Hero */}
      <section className="gx-ab-hero">
        <div className="gx-ab-hero-card">
          <div className="gx-ab-hero-copy">
            <p className="gx-eyebrow is-light">About George</p>
            <h1>
              A better way to
              <br />
              build a <em>business.</em>
            </h1>
            <p className="gx-ab-lead">
              I’m George Ogunbande: author, HR professional and builder of client systems for small businesses. I help founders and small business owners turn big ideas into clear decisions and practical next steps.
            </p>
            <div className="gx-ab-actions">
              <Link href="/book" className="gx-btn gx-btn-gold">
                Work with George <ArrowUpRight size={15} />
              </Link>
              <Link href="/books" className="gx-btn gx-ab-ghost">
                Read the books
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
          <p className="gx-eyebrow">My story</p>
          <h2>
            Building a business asks you
            <br />
            to wear <em>many hats.</em>
          </h2>
          <p>
            My work sits where people, strategy and business growth meet. Experience in human resources, entrepreneurship and board governance shapes how I think about it: start with the real problem, bring people along, and make the next step practical.
          </p>
          <p>
            Through my books, speaking and consulting, I explore what it takes to turn ambition into something that works, even on a tight budget.
          </p>
          <blockquote>Think. Solve. Act. Good ideas only count once they become the next step.</blockquote>
        </div>
      </section>

      {/* Mission and vision */}
      <section className="gx-sec gx-ab-mv">
        <div className="gx-ab-mv-card">
          <p className="gx-eyebrow">Mission</p>
          <h2>
            Make better business <em>possible.</em>
          </h2>
          <p>To give founders, small business owners and people leaders the clarity, frameworks and practical support they need to build something that lasts.</p>
        </div>
        <div className="gx-ab-mv-card is-dark">
          <p className="gx-eyebrow is-light">Vision</p>
          <h2>
            Small budgets. <em>Big brands.</em>
          </h2>
          <p>A world where a good idea is not held back by a small budget, and where growing businesses build teams that move with them.</p>
        </div>
      </section>

      {/* Values */}
      <section className="gx-sec gx-ab-values">
        <div className="gx-head">
          <div>
            <p className="gx-eyebrow">What I stand for</p>
            <h2>
              Four ideas behind
              <br />
              <em>everything I do.</em>
            </h2>
          </div>
          <p className="gx-aside">The same principles run through the books, the talks and every consulting conversation.</p>
        </div>
        <div className="gx-ab-values-grid">
          {VALUES.map((v, i) => (
            <div key={v.title} className="gx-ab-value">
              <div className="gx-ab-value-top">
                <span>0{i + 1}</span>
                <i className={`is-q${i + 1}`} aria-hidden="true">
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
            <p className="gx-eyebrow">The work</p>
            <h2>
              Many hats.
              <br />
              <em>One purpose.</em>
            </h2>
          </div>
          <p className="gx-aside">Each role feeds the others: the company tests the ideas, the books share them, and the talks and consulting put them to work.</p>
        </div>
        <div className="gx-ab-work-grid">
          {WORK.map(({ icon: Icon, title, text, href, cta }) => (
            <Link key={title} href={href} className="gx-ab-work-card">
              <span className="gx-ab-work-icon" aria-hidden="true">
                <Icon size={20} />
              </span>
              <h3>{title}</h3>
              <p>{text}</p>
              <span className="gx-ab-work-more">
                {cta} <ArrowUpRight size={15} />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Approach */}
      <section className="gx-ab-approach">
        <div className="gx-ab-approach-card">
          <div className="gx-head">
            <div>
              <p className="gx-eyebrow is-light">How I work</p>
              <h2>
                Understand first.
                <br />
                Act with <em>purpose.</em>
              </h2>
            </div>
            <p className="gx-aside">Four steps behind every engagement, in this order.</p>
          </div>
          <ol className="gx-ab-steps">
            {STEPS.map((s, i) => (
              <li key={s.title}>
                <span className="gx-ab-step-dot" aria-hidden="true" />
                <div className="gx-ab-step-card">
                  <b>0{i + 1}</b>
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
