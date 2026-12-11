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
import { AMAZON, INSTAGRAM, LINKEDIN, FAQ, FRAMEWORKS, TALES_PREORDER, TALKS, mail } from "./content";

// George's home page, built from the approved design. Copy lives here; the bookshop itself is /books (Admin > Books).

export const metadata: Metadata = {
  title: { absolute: "George Ogunbande | Author, Speaker & Business Strategist" },
  description: "Author, HR professional and Founder & CEO of FlatPurse. Books, speaking and consulting on building a stronger brand, a better business and a team that moves with you.",
  alternates: { canonical: "/" },
};

function Eyebrow({ children, light = false }: { children: React.ReactNode; light?: boolean }) {
  return <p className={`gx-eyebrow${light ? " is-light" : ""}`}>{children}</p>;
}

export default function Home() {
  return (
    <div className="gx-home">
      <JsonLd
        data={person({
          name: "George Ogunbande",
          description: "Author, HR professional and Founder & CEO of FlatPurse. George helps founders and small business owners turn big ideas into clear decisions and practical next steps.",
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
                Big ambition.
                <br />
                <em>Practical moves.</em>
              </h1>
            </div>
            <div className="gx-hero-side">
              <p className="gx-lead">
                Build a stronger brand, a better business, and a team that moves with you. Through books, talks and hands-on consulting, I help founders and small business owners turn big ideas into clear decisions and practical next steps.
              </p>
              <div className="gx-row">
                <a href="#books" className="gx-btn gx-btn-gold">
                  Explore my books
                </a>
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
          <h2>My Story</h2>
          <div className="gx-story-right">
            <ScrollFillText
              paragraphs={[
                "I’m George Ogunbande, author, HR professional, and Founder & CEO of FlatPurse. I write and speak about the decisions behind a business: what to build, how to work, and who to bring along.",
                "Building a business asks you to wear many hats. I start with the real problem, bring people along, and make the next step practical.",
              ]}
            />
          </div>
        </div>
        <InView className="gx-story-cards">
          <div className="gx-story-card is-dark">
            <span>Books</span>
            <CountUp to={2} />
            <p>
              <em>Small Money Big Brand</em> and <em>Tales Told by an Idiot</em>
            </p>
          </div>
          <div className="gx-story-card">
            <span>Frameworks</span>
            <CountUp to={6} />
            <p>Practical tools inside Small Money Big Brand, from first idea to a team that lasts</p>
          </div>
        </InView>
      </section>

      {/* Books */}
      <section className="gx-sec" id="books">
        <BookTabs
          books={[
            {
              tab: "Small Money Big Brand",
              eyebrow: "The books",
              title: "Small Money Big Brand",
              lead: "Build a powerful brand, win loyal customers, and create lasting impact, even on a tight budget.",
              body: "For aspiring founders and small business owners. Six chapters connect how you think, understand customers, build systems, organize a team, show up, and keep the customers you earn.",
              cover: "/author/smbb-hand.webp",
              coverAlt: "A hand holding a copy of Small Money Big Brand",
              photo: true,
              primary: { label: "Buy the book", href: "/books" },
              links: [
                { label: "Buy on Amazon.ca", href: AMAZON, external: true },
                { label: "Read the free chapter", href: "#free-chapter" },
              ],
            },
            {
              tab: "Tales Told by an Idiot",
              eyebrow: "Stories · Mistakes · Lessons",
              title: "Tales Told by an Idiot",
              lead: "Sixteen business mistakes and the lessons they leave behind.",
              body: "Paperback preorders are available through Stripe. For a direct order, send George a note.",
              cover: "/author/tales-hand.webp",
              coverAlt: "A hand pulling Tales Told by an Idiot from a bookshelf",
              photo: true,
              primary: { label: "View preorder options", href: TALES_PREORDER, external: true },
              links: [{ label: "Enquire about a direct order", href: mail("Direct order: Tales Told by an Idiot") }],
            },
          ]}
        />

        <div className="gx-fw">
          <div className="gx-fw-head">
            <Eyebrow>Inside Small Money Big Brand</Eyebrow>
            <h2>
              Six frameworks.
              <br />
              One business to build.
            </h2>
            <p>From the first idea to a team that lasts, each framework turns a big question into a practical next step.</p>
          </div>
          <FrameworkCards items={FRAMEWORKS} />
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
              <span>Author &amp; founder</span>
              <b>George</b>
              <b>Ogunbande</b>
            </h2>
            <p>I’m an author, founder, and HR professional. My work sits where people, strategy, and business growth meet.</p>
            <p>Building a business asks you to wear many hats. My experience in human resources, entrepreneurship, and board governance shapes how I think about the work: start with the real problem, bring people along, and make the next step practical.</p>
            <p>
              I’m the Founder &amp; CEO of FlatPurse, and the author of <em>Small Money Big Brand</em> and <em>Tales Told by an Idiot</em>. Through my books, speaking, and consulting, I explore what it takes to turn ambition into something that works.
            </p>
            <Link href="/about" className="gx-btn gx-btn-navy gx-meet-btn">
              Read more <ArrowUpRight size={18} />
            </Link>
          </div>
        </div>
      </section>

      {/* Consulting */}
      <section className="gx-sec" id="consulting">
        <div className="gx-head">
          <div>
            <Eyebrow>01 / Business &amp; HR consulting</Eyebrow>
            <h2>
              Better business.
              <br />
              <em>Built around people.</em>
            </h2>
          </div>
          <div className="gx-aside">
            <p>Practical support at the intersection of people and business: the strategy, systems, and conversations that help your organization move forward.</p>
            <p>For business owners and people leaders facing unclear priorities, growing teams, or HR processes that need more structure.</p>
            <Link href="/book" className="gx-btn gx-btn-navy">
              Discuss your business <ArrowUpRight size={15} />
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
              <Eyebrow light>02 / Speaking &amp; workshops</Eyebrow>
              <h2>
                Give the room
                <br />
                <em>something to act on.</em>
              </h2>
            </div>
            <p className="gx-aside">For founders, teams, and organizations ready to turn a conversation into a practical next step.</p>
          </div>
          <TalkBands talks={TALKS} />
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
              <li>Chapter one</li>
              <li>Growth checklist</li>
              <li>Free</li>
            </ul>
          </div>
          <div className="gx-chapter-copy">
            <Eyebrow light>Notes for your next move</Eyebrow>
            <h2>
              Keep good ideas
              <br />
              <em>close at hand.</em>
            </h2>
            <p className="gx-lead">
              Start <em>Small Money Big Brand</em> today. Leave your email and the first chapter is yours, with a checklist to put it to work.
            </p>
            <ul className="gx-chapter-list">
              <li><span><BookOpen size={16} /></span><div><b>Chapter one</b>The opening chapter of the book, free to read today.</div></li>
              <li><span><ListChecks size={16} /></span><div><b>The growth checklist</b>A short list to help you put the chapter to work in your business.</div></li>
            </ul>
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
          <div className="gx-aside gx-ins-aside">
            <p>Short, practical prompts for how you build, lead, and execute.</p>
            <Link href="/blog" className="gx-btn gx-btn-navy">
              See all ideas <ArrowUpRight size={15} />
            </Link>
          </div>
        </div>
        <div className="gx-ins">
          <Link href="/blog" className="gx-ins-card is-feature">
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
            <div className="gx-ins-body">
              <span className="gx-ins-tag">Business strategy</span>
              <h3>Before you spend, get clear.</h3>
              <p>Three questions to ask before your next business investment.</p>
              <span className="gx-ins-more">
                Read the idea
                <span className="gx-ins-arrow"><ArrowUpRight size={16} /></span>
              </span>
            </div>
          </Link>
          <div className="gx-ins-side">
            <Link href="/blog" className="gx-ins-card">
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
              <div className="gx-ins-body">
                <span className="gx-ins-tag">People &amp; culture</span>
                <h3>Make expectations a conversation.</h3>
                <p>A simple starting point for a more useful performance check-in.</p>
                <span className="gx-ins-more">
                  Read the idea
                  <span className="gx-ins-arrow"><ArrowUpRight size={16} /></span>
                </span>
              </div>
            </Link>
            <Link href="/blog" className="gx-ins-card">
              <div className="gx-idea-art is-navy">
                <svg viewBox="0 0 200 110" aria-hidden="true">
                  <circle cx="100" cy="62" r="44" />
                  <circle cx="108" cy="58" r="44" />
                  <circle cx="116" cy="54" r="44" />
                </svg>
                <small>
                  Make room
                  <br />
                  for better work.
                </small>
              </div>
              <div className="gx-ins-body">
                <span className="gx-ins-tag">Technology &amp; execution</span>
                <h3>Give the tool a job.</h3>
                <p>Start your next automation with the task, not the software.</p>
                <span className="gx-ins-more">
                  Read the idea
                  <span className="gx-ins-arrow"><ArrowUpRight size={16} /></span>
                </span>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <FaqSection items={FAQ} intro="Answers about the books, booking George and staying in touch." />

      {/* Closing call to action */}
      <ClosingCta />
    </div>
  );
}
