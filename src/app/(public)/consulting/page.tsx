import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Building2, Lightbulb, Sprout, UserCog } from "lucide-react";
import { ClosingCta, ConsultingCards, FaqSection, IconCards, PageHero, StepsBand } from "../PageBits";
import { FAQ, mail } from "../content";

export const metadata: Metadata = {
  title: "Business & HR consulting",
  description:
    "Practical business and HR consulting from George Ogunbande: clear direction, a stronger team and systems that scale, for founders, small business owners and people leaders.",
  alternates: { canonical: "/consulting" },
};

const WHO = [
  { icon: Lightbulb, title: "Founders at the idea stage", text: "You have the idea and the drive. You want to test it properly and spend what little you have on the right things." },
  { icon: Building2, title: "Small business owners", text: "The business works, but priorities compete and it is hard to see which move matters most right now." },
  { icon: UserCog, title: "People leaders and HR", text: "You need clearer roles, better performance conversations and HR processes that hold up as you grow." },
  { icon: Sprout, title: "Growing teams", text: "More people, more moving parts. You want structure that helps the team move together instead of slowing it down." },
];

const STEPS = [
  { title: "Book a call", text: "Tell George what is happening in the business and where it feels stuck." },
  { title: "Get clear", text: "Name the real problem, the constraints and what a good outcome looks like." },
  { title: "Make a plan", text: "Agree the priorities, who owns them and the first practical step." },
  { title: "Put it to work", text: "Act on the plan, review what changed and adjust together." },
];

export default function ConsultingPage() {
  return (
    <div className="gx-home gx-ab">
      <PageHero
        eyebrow="Business & HR consulting"
        title={
          <>
            Better business.
            <br />
            Built around <em>people.</em>
          </>
        }
        lead="Practical support at the intersection of people and business: the strategy, systems and conversations that help your organization move forward."
        actions={
          <>
            <Link href="/consult" className="gx-btn gx-btn-gold">
              Discuss your business <ArrowUpRight size={15} />
            </Link>
            <a href={mail("Consulting enquiry")} className="gx-btn gx-ab-ghost">
              Email George
            </a>
          </>
        }
        aside={
          <div className="gx-ab-hero-photo is-wide">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/author/george-office.webp" alt="George Ogunbande at his desk" fetchPriority="high" />
          </div>
        }
      />

      <section className="gx-sec">
        <div className="gx-head">
          <div>
            <p className="gx-eyebrow">What we work on</p>
            <h2>
              Three areas.
              <br />
              <em>One stronger business.</em>
            </h2>
          </div>
          <p className="gx-aside">Most engagements start in one area and touch the other two. Direction shapes the team, and the team needs systems to work well.</p>
        </div>
        <ConsultingCards />
      </section>

      <section className="gx-sec gx-pg-tight">
        <div className="gx-head">
          <div>
            <p className="gx-eyebrow">Who it is for</p>
            <h2>
              Built for people
              <br />
              <em>doing the work.</em>
            </h2>
          </div>
          <p className="gx-aside">For business owners and people leaders facing unclear priorities, growing teams, or HR processes that need more structure.</p>
        </div>
        <IconCards items={WHO} />
      </section>

      <StepsBand
        eyebrow="How it works"
        title={
          <>
            Understand first.
            <br />
            Act with <em>purpose.</em>
          </>
        }
        aside="Every engagement follows the same four steps, sized to your business."
        steps={STEPS}
      />

      <FaqSection items={[FAQ[4], FAQ[5], FAQ[6]]} intro="Answers about scope, tailoring and booking a consulting session." />

      <ClosingCta />
    </div>
  );
}
