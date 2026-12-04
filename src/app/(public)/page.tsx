import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Check, Compass, Layers, Minus, Plus, Users } from "lucide-react";
import { FreeChapterForm } from "./FreeChapterForm";
import { ScrollFillText } from "./ScrollFillText";
import { CountUp, InView } from "./InView";
import { FrameworkCards } from "./FrameworkCards";
import { TalkBands } from "./TalkBands";
import { BookTabs } from "./BookTabs";
import { HomeBooking } from "./HomeBooking";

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
  {
    name: "Think. Solve. Act.",
    title: "Turn a problem into a clear decision",
    text: "Most problems stall because they never become a decision. Name the real problem, weigh your options and commit to one practical next step you can take this week.",
  },
  {
    name: "DIG",
    title: "Know your customer before you build",
    text: "Before you spend money on a product, understand who it is for and the problem they actually have. Listen first, then build what they will pay for.",
  },
  {
    name: "W.I.R.E.",
    title: "Set up systems that do the heavy lifting",
    text: "Decide which work your tools and automation should carry and where human judgment still matters, so the business runs without you doing everything.",
  },
  {
    name: "F.L.O.O.R.",
    title: "Build a team that knows its role",
    text: "Make roles, ownership and ways of working clear, so people know what is theirs, who to go to and how the team moves together.",
  },
  {
    name: "S.H.O.W.",
    title: "Make your brand impossible to miss",
    text: "Show up with a clear, consistent presence, so customers recognise you, remember you and know what you stand for, even on a small budget.",
  },
  {
    name: "K.E.E.P.",
    title: "Keep what you have worked to earn",
    text: "Turn good work into habits: keep customers coming back, hold your standards as you grow and build value that lasts.",
  },
];

const TALKS = [
  ["Building a Bigger Business on a Smaller Budget", "For founders, small business owners, and business associations.", "Explore how to test demand, choose priorities, and build a recognizable brand with limited resources."],
  ["From Ideas to Execution", "For entrepreneurs, leadership teams, and project owners.", "Work through a clear problem, a small test, and a next step with an owner and decision point."],
  ["People, AI, and the Future of Work", "For HR professionals, managers, and teams considering new tools.", "Examine which work can be delegated to technology, where judgment matters, and how to bring people into the change."],
  ["Leadership, Organizational Growth, and Change", "For people leaders and growing organizations.", "Consider role clarity, expectations, and the conversations that help a team work through change."],
];

const CONSULTING = [
  {
    tag: "Direction",
    title: "Set a clear direction",
    text: "Business positioning and growth priorities. Get clear on the problem, your audience, and the next useful move.",
    points: ["Positioning and offer review", "Growth priorities for the next 90 days", "A clear decision on what to stop"],
  },
  {
    tag: "People",
    title: "Get the best from your team",
    text: "People strategy and performance management. Connect expectations, conversations, and the work that matters.",
    points: ["Role clarity and expectations", "Performance conversations that land", "Hiring for the stage you are in"],
  },
  {
    tag: "Systems",
    title: "Build structure that scales",
    text: "HR systems and organizational effectiveness. Bring structure to how your team works and your business grows.",
    points: ["HR policies and processes", "Onboarding and reviews that run themselves", "Simple tools your team will use"],
  },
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
        <div className="gx-cs">
          {CONSULTING.map((c, i) => {
            const Icon = [Compass, Users, Layers][i];
            return (
              <div key={c.tag} className="gx-cs-card">
                <div className="gx-cs-top">
                  <span className="gx-cs-icon" aria-hidden="true"><Icon size={20} /></span>
                  <span className="gx-cs-tag">0{i + 1} / {c.tag}</span>
                </div>
                <h3>{c.title}</h3>
                <p>{c.text}</p>
                <ul>
                  {c.points.map((pt) => (
                    <li key={pt}><Check size={15} aria-hidden="true" />{pt}</li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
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
          <Link href="/book" className="gx-btn gx-btn-navy">
            Start a conversation <ArrowUpRight size={15} />
          </Link>
        </div>
      </section>
    </div>
  );
}
