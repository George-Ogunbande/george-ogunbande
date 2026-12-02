import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, BookOpen, Mic, Minus, Plus } from "lucide-react";
import { FreeChapterForm } from "./FreeChapterForm";

// George's home page, built from the approved design. Copy lives here; the bookshop itself is /books (Admin > Books).

export const metadata: Metadata = {
  title: { absolute: "George Ogunbande | Author, Speaker & Business Strategist" },
  description: "Author, HR professional and Founder & CEO of FlatPurse. Books, speaking and consulting on building a stronger brand, a better business and a team that moves with you.",
  alternates: { canonical: "/" },
};

const EMAIL = "info@georgeogunbande.com";
const AMAZON = "https://www.amazon.ca/SMALL-MONEY-BIG-BRAND-ENTERPRENEURS/dp/B0CSDXJ499";
const TALES_PREORDER = "https://buy.stripe.com/5kQbJ00TT2U7bneabja7C00";
const mail = (subject: string) => `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}`;

const FRAMEWORKS = [
  ["Think. Solve. Act.", "Turn a problem into a decision and a practical next step."],
  ["DIG", "Understand the customer and the problem before you build."],
  ["W.I.R.E.", "Choose systems, automation, and where human judgment belongs."],
  ["F.L.O.O.R.", "Clarify roles and how the team works together."],
  ["S.H.O.W.", "Make your brand’s presence clear and consistent."],
  ["K.E.E.P.", "Build habits for retention, standards, and lasting value."],
];

const TALKS = [
  ["Building a Bigger Business on a Smaller Budget", "For founders, small business owners, and business associations.", "Explore how to test demand, choose priorities, and build a recognizable brand with limited resources."],
  ["From Ideas to Execution", "For entrepreneurs, leadership teams, and project owners.", "Work through a clear problem, a small test, and a next step with an owner and decision point."],
  ["People, AI, and the Future of Work", "For HR professionals, managers, and teams considering new tools.", "Examine which work can be delegated to technology, where judgment matters, and how to bring people into the change."],
  ["Leadership, Organizational Growth, and Change", "For people leaders and growing organizations.", "Consider role clarity, expectations, and the conversations that help a team work through change."],
];

const CONSULTING = [
  ["Direction", "Business positioning and growth priorities. Get clear on the problem, your audience, and the next useful move."],
  ["People", "People strategy and performance management. Connect expectations, conversations, and the work that matters."],
  ["Systems", "HR systems and organizational effectiveness. Bring structure to how your team works and your business grows."],
];

const FAQ = [
  ["Which book should I start with?", "Start with Small Money Big Brand for six practical frameworks on building a business and brand on a tight budget. Tales Told by an Idiot explores sixteen business mistakes."],
  ["Do I need a business already to read Small Money Big Brand?", "No. It is written for people at the idea stage and for established owners who want more structure. The frameworks cover decisions, customers, systems, teams, visibility, and retention."],
  ["Where can I buy the books?", "In the bookshop on this site, as an e-book or a printed copy. Small Money Big Brand is also on Amazon.ca, and Tales Told by an Idiot preorders open through Stripe. Signed or bulk-copy requests go directly to George by email."],
  ["Can I read a sample first?", `Yes. Enter your email to get the free Small Money Big Brand chapter and growth checklist. First name and email updates are optional. You can also request the Tales Told by an Idiot sampler by emailing ${EMAIL}.`],
  ["What can I book George for?", "Keynotes, panel conversations, practical workshops, and business or HR consulting. Topics include building on a small budget, moving from ideas to execution, and people, AI, and the future of work."],
  ["Can a session be tailored to my team?", "Yes. Share who will be in the room, the challenge you want to address, and what a useful outcome would look like. George can then discuss the scope and format with you."],
  ["How do I enquire about availability and fees?", "Send an enquiry with your event date, location, audience, and goals. George confirms availability, scope, and fees directly; an enquiry does not reserve a date."],
  ["What happens when I sign up for updates?", `Your email address and consent are saved for George’s email updates. Requesting the chapter does not subscribe you unless you choose email updates. To unsubscribe or request deletion, email ${EMAIL}.`],
];

function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return <p className={`gx-eyebrow${light ? " is-light" : ""}`}>{children}</p>;
}

export default function Home() {
  return (
    <div className="gx-home">
      {/* Hero */}
      <section className="gx-hero" id="home">
        <div className="gx-hero-text">
          <Eyebrow>George Ogunbande / Author · Founder · Speaker</Eyebrow>
          <h1>
            Big ambition.
            <br />
            <em>Practical moves.</em>
          </h1>
          <p className="gx-lead">Build a stronger brand, a better business, and a team that moves with you.</p>
          <div className="gx-row">
            <a href="#books" className="gx-btn gx-btn-navy">
              Explore my books
            </a>
            <a href="#speaking" className="gx-link">
              Invite George to speak <ArrowUpRight size={14} />
            </a>
          </div>
          <p className="gx-tags">
            Business strategy <span>/</span> People &amp; culture <span>/</span> Execution
          </p>
        </div>
        <div className="gx-hero-photo">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/author/george-portrait.jpg" alt="George Ogunbande" />
          <p>
            A founder’s mindset.
            <br />
            <em>A people-first lens.</em>
          </p>
        </div>
      </section>
      <div className="gx-work">
        <span className="gx-eyebrow is-light">The work</span>
        <a href="#books">Ideas on the page</a>
        <a href="#speaking">Perspective in the room</a>
        <a href="#consulting">Clarity for your business</a>
      </div>

      {/* Intro */}
      <section className="gx-sec gx-intro">
        <Eyebrow>Business experience. A people perspective.</Eyebrow>
        <div>
          <p>I’m George Ogunbande, author, HR professional, and Founder &amp; CEO of FlatPurse. I write and speak about the decisions behind a business: what to build, how to work, and who to bring along.</p>
          <a href="#about" className="gx-link">
            More about George <ArrowRight size={14} />
          </a>
        </div>
      </section>

      {/* Books */}
      <section className="gx-sec" id="books">
        <div className="gx-head">
          <div>
            <Eyebrow>The books</Eyebrow>
            <h2>
              Start small.
              <br />
              <em>Build something that lasts.</em>
            </h2>
          </div>
          <p className="gx-aside">The book for turning ambition into a brand, without a big-brand budget.</p>
        </div>

        <div className="gx-feature">
          <div className="gx-feature-art">
            <small>The business builder’s bookshelf</small>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/author/cover-smbb.jpg" alt="Small Money Big Brand book cover" />
          </div>
          <div className="gx-feature-text">
            <Eyebrow>The featured book / By George Ogunbande</Eyebrow>
            <h3>
              Small Money
              <br />
              Big Brand
            </h3>
            <p className="gx-lead">Build a powerful brand, win loyal customers, and create lasting impact, even on a tight budget.</p>
            <p>
              <b>For aspiring founders and small business owners.</b> Six chapters connect how you think, understand customers, build systems, organize a team, show up, and keep the customers you earn.
            </p>
            <div className="gx-stack">
              <Link href="/books" className="gx-btn gx-btn-navy">
                Buy the book <ArrowRight size={15} />
              </Link>
              <a href={AMAZON} target="_blank" rel="noopener noreferrer" className="gx-link is-quiet">
                Buy on Amazon.ca <ArrowUpRight size={14} />
              </a>
              <a href="#free-chapter" className="gx-link is-quiet">
                Read the free chapter <ArrowRight size={14} />
              </a>
            </div>
          </div>
        </div>

        <div className="gx-frameworks">
          <div>
            <Eyebrow>Inside Small Money Big Brand</Eyebrow>
            <h3>
              Six frameworks.
              <br />
              <em>One business to build.</em>
            </h3>
          </div>
          <dl>
            {FRAMEWORKS.map(([t, d]) => (
              <div key={t}>
                <dt>{t}</dt>
                <dd>{d}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="gx-tales">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/author/cover-tales.jpg" alt="Tales Told by an Idiot book cover" />
          <div>
            <Eyebrow>Stories · Mistakes · Lessons</Eyebrow>
            <h3>Tales Told by an Idiot</h3>
          </div>
          <div>
            <p>Sixteen business mistakes and the lessons they leave behind. Paperback preorders are available through Stripe.</p>
            <div className="gx-row">
              <a href={TALES_PREORDER} target="_blank" rel="noopener noreferrer" className="gx-link is-gold">
                View preorder options <ArrowUpRight size={14} />
              </a>
              <a href={mail("Direct order: Tales Told by an Idiot")} className="gx-link is-quiet">
                Enquire about a direct order <ArrowRight size={14} />
              </a>
            </div>
          </div>
        </div>

        <div className="gx-bulk">
          <BookOpen size={18} />
          <p>
            <b>Good ideas are better shared.</b> Books for your team, event, or organization.
          </p>
          <a href={mail("Bulk book order")} className="gx-link is-gold">
            Ask about bulk orders <ArrowUpRight size={14} />
          </a>
        </div>
      </section>

      {/* Speaking */}
      <section className="gx-band is-navy" id="speaking">
        <div className="gx-sec">
          <div className="gx-head">
            <div>
              <Eyebrow light>01 / Speaking &amp; workshops</Eyebrow>
              <h2>
                Give the room
                <br />
                <em>something to act on.</em>
              </h2>
            </div>
            <p className="gx-aside">For founders, teams, and organizations ready to turn a conversation into a practical next step.</p>
          </div>
          <div className="gx-split">
            <div className="gx-speak-intro">
              <Mic size={26} strokeWidth={1.4} className="gx-gold" />
              <h3>
                A fresh perspective.
                <br />A practical next step.
              </h3>
              <p>Thought-provoking talks that connect business growth, leadership, and the future of work to the decisions your audience faces.</p>
              <Link href="/contact" className="gx-btn gx-btn-gold">
                Invite George to speak <ArrowUpRight size={15} />
              </Link>
              <small>Keynotes · Panels · Team sessions</small>
            </div>
            <ol className="gx-talks">
              {TALKS.map(([t, who, d], i) => (
                <li key={t}>
                  <span>0{i + 1}</span>
                  <div>
                    <h4>{t}</h4>
                    <small>{who}</small>
                    <p>{d}</p>
                  </div>
                </li>
              ))}
              <li className="gx-talks-more">
                <div>
                  <p>Prefer a working session?</p>
                  <Link href="/contact" className="gx-link is-gold">
                    Explore a tailored workshop <ArrowUpRight size={14} />
                  </Link>
                </div>
              </li>
            </ol>
          </div>
        </div>
      </section>

      {/* Consulting */}
      <section className="gx-sec" id="consulting">
        <div className="gx-head">
          <div>
            <Eyebrow>02 / Business &amp; HR consulting</Eyebrow>
            <h2>
              Better business.
              <br />
              <em>Built around people.</em>
            </h2>
          </div>
          <div className="gx-aside">
            <p>Practical support at the intersection of people and business: the strategy, systems, and conversations that help your organization move forward.</p>
            <p>For business owners and people leaders facing unclear priorities, growing teams, or HR processes that need more structure.</p>
            <Link href="/contact" className="gx-btn gx-btn-navy">
              Discuss your business <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
        <div className="gx-cols">
          {CONSULTING.map(([t, d], i) => (
            <div key={t}>
              <small>0{i + 1} /</small>
              <h3>{t}</h3>
              <p>{d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* About */}
      <section className="gx-band is-sand" id="about">
        <div className="gx-sec gx-about">
          <div className="gx-about-photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/author/george-office.webp" alt="George Ogunbande at work" loading="lazy" />
            <span>Edmonton, Alberta</span>
          </div>
          <div>
            <Eyebrow>Meet George</Eyebrow>
            <h2>
              A founder’s mindset.
              <br />A people-first lens.
              <br />
              <em>A bias for action.</em>
            </h2>
            <p className="gx-lead">I’m George Ogunbande: author, founder, and HR professional. My work sits where people, strategy, and business growth meet.</p>
            <p>Building a business asks you to wear many hats. My experience in human resources, entrepreneurship, and board governance shapes how I think about the work: start with the real problem, bring people along, and make the next step practical.</p>
            <p>
              I’m the Founder &amp; CEO of FlatPurse, and the author of <em>Small Money Big Brand</em> and <em>Tales Told by an Idiot</em>. Through my books, speaking, and consulting, I explore what it takes to turn ambition into something that works.
            </p>
            <dl className="gx-creds">
              <div>
                <dt>University of Windsor</dt>
                <dd>Labour Studies &amp; HR Management</dd>
              </div>
              <div>
                <dt>Founder &amp; CEO</dt>
                <dd>FlatPurse Inc.</dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* Free chapter */}
      <section className="gx-band is-navy" id="free-chapter">
        <div className="gx-sec gx-chapter">
          <div className="gx-chapter-art">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/author/cover-smbb.jpg" alt="" loading="lazy" />
            <span>
              Think.
              <br />
              <em>Solve.</em>
              <br />
              Act.
            </span>
          </div>
          <div>
            <Eyebrow light>Notes for your next move</Eyebrow>
            <h2>
              Keep good ideas
              <br />
              <em>close at hand.</em>
            </h2>
            <p className="gx-lead">
              Read chapter one of <em>Small Money Big Brand</em> and get the growth checklist. Just your email to start; your first name is optional.
            </p>
            <FreeChapterForm />
          </div>
        </div>
      </section>

      {/* Insights */}
      <section className="gx-sec" id="insights">
        <div className="gx-head">
          <div>
            <Eyebrow>Ideas to put to work</Eyebrow>
            <h2>
              A little clarity.
              <br />
              <em>A better next step.</em>
            </h2>
          </div>
          <p className="gx-aside">Short, practical prompts for how you build, lead, and execute.</p>
        </div>
        <div className="gx-cols gx-ideas">
          <article>
            <div className="gx-idea-art is-stone">
              <span>
                Think.
                <br />
                <em>Solve.</em>
                <br />
                Act.
              </span>
              <i>01</i>
            </div>
            <Eyebrow>Business strategy</Eyebrow>
            <h3>Before you spend, get clear.</h3>
            <p>Three questions to ask before your next business investment.</p>
            <Link href="/blog" className="gx-link is-gold">
              Read the idea <ArrowUpRight size={14} />
            </Link>
          </article>
          <article>
            <div className="gx-idea-art is-green">
              <svg viewBox="0 0 200 80" aria-hidden="true">
                <circle cx="70" cy="40" r="30" />
                <circle cx="100" cy="40" r="30" className="is-fill" />
                <circle cx="130" cy="40" r="30" />
              </svg>
              <small>
                People make
                <br />
                the difference.
              </small>
            </div>
            <Eyebrow>People &amp; culture</Eyebrow>
            <h3>Make expectations a conversation.</h3>
            <p>A simple starting point for a more useful performance check-in.</p>
            <Link href="/blog" className="gx-link is-gold">
              Read the idea <ArrowUpRight size={14} />
            </Link>
          </article>
          <article>
            <div className="gx-idea-art is-navy">
              <svg viewBox="0 0 200 110" aria-hidden="true">
                <circle cx="140" cy="62" r="44" />
                <circle cx="148" cy="58" r="44" />
                <circle cx="156" cy="54" r="44" />
              </svg>
              <small>
                Make room
                <br />
                for better work.
              </small>
            </div>
            <Eyebrow>Technology &amp; execution</Eyebrow>
            <h3>Give the tool a job.</h3>
            <p>Start your next automation with the task, not the software.</p>
            <Link href="/blog" className="gx-link is-gold">
              Read the idea <ArrowUpRight size={14} />
            </Link>
          </article>
        </div>
      </section>

      {/* FAQ */}
      <section className="gx-sec gx-faq" id="faq">
        <div>
          <Eyebrow>Before we begin</Eyebrow>
          <h2>
            A few good
            <br />
            <em>questions.</em>
          </h2>
        </div>
        <div>
          {FAQ.map(([q, a], i) => (
            <details key={q} open={i === 0}>
              <summary>
                {q}
                <Plus size={16} className="gx-faq-open" />
                <Minus size={16} className="gx-faq-close" />
              </summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Closing call to action */}
      <section className="gx-band is-gold">
        <div className="gx-sec gx-cta">
          <div>
            <Eyebrow>Let’s build something that matters</Eyebrow>
            <h2>
              Your next chapter
              <br />
              starts with <em>a conversation.</em>
            </h2>
          </div>
          <Link href="/contact" className="gx-btn gx-btn-navy">
            Start a conversation <ArrowUpRight size={15} />
          </Link>
        </div>
      </section>
    </div>
  );
}
