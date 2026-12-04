import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Briefcase, Mic, MessagesSquare, PenTool, Presentation, Users } from "lucide-react";
import { TalkBands } from "../TalkBands";
import { ClosingCta, FaqSection, IconCards, PageHero, StepsBand } from "../PageBits";
import { FAQ, TALKS, mail } from "../content";

export const metadata: Metadata = {
  title: "Speaking & workshops",
  description:
    "Book George Ogunbande for keynotes, panel conversations and practical workshops on building on a small budget, moving from ideas to execution, and people, AI and the future of work.",
  alternates: { canonical: "/speaking" },
};

const FORMATS = [
  { icon: Mic, title: "Keynotes", text: "A focused talk that leaves the room with one clear idea and a next step to act on." },
  { icon: MessagesSquare, title: "Panel conversations", text: "Honest, practical answers on building a business, leading people and handling change." },
  { icon: PenTool, title: "Workshops", text: "Hands-on sessions where teams work through a real problem and leave with a plan." },
];

const WHO = [
  { icon: Briefcase, title: "Business associations", text: "Founders and small business owners who want ideas they can use on Monday." },
  { icon: Presentation, title: "Conferences and events", text: "A practical voice on brand, execution and the future of work." },
  { icon: Users, title: "Leadership and HR teams", text: "Sessions on role clarity, change, and bringing people along with new tools." },
];

const STEPS = [
  { title: "Share the brief", text: "Your date, location, audience and what a useful outcome would look like." },
  { title: "Shape the session", text: "Agree the format and tailor the talk to the people in the room." },
  { title: "Deliver", text: "A practical, engaging session built around something the room can act on." },
  { title: "Follow through", text: "Talk about next steps, from books for the team to a follow-up workshop." },
];

export default function SpeakingPage() {
  return (
    <div className="gx-home gx-ab">
      <PageHero
        eyebrow="Speaking & workshops"
        title={
          <>
            Give the room
            <br />
            something to <em>act on.</em>
          </>
        }
        lead="For founders, teams and organizations ready to turn a conversation into a practical next step. Keynotes, panels and workshops, tailored to your audience."
        actions={
          <>
            <Link href="/book" className="gx-btn gx-btn-gold">
              Book George to speak <ArrowUpRight size={15} />
            </Link>
            <a href={mail("Speaking enquiry")} className="gx-btn gx-ab-ghost">
              Email George
            </a>
          </>
        }
        aside={
          <ul className="gx-pg-formats">
            {FORMATS.map(({ icon: Icon, title, text }) => (
              <li key={title}>
                <span aria-hidden="true">
                  <Icon size={20} />
                </span>
                <div>
                  <b>{title}</b>
                  {text}
                </div>
              </li>
            ))}
          </ul>
        }
      />

      <section className="gx-sec">
        <div className="gx-head">
          <div>
            <p className="gx-eyebrow">Talks</p>
            <h2>
              Four talks.
              <br />
              <em>Each one tailored.</em>
            </h2>
          </div>
          <p className="gx-aside">Hover or tap a talk to see who it is for and what it covers. Each can run as a keynote, a panel or a workshop.</p>
        </div>
        <TalkBands talks={TALKS} />
      </section>

      <section className="gx-sec gx-pg-tight">
        <div className="gx-head">
          <div>
            <p className="gx-eyebrow">Who books George</p>
            <h2>
              Rooms full of people
              <br />
              <em>building something.</em>
            </h2>
          </div>
          <p className="gx-aside">From a small association breakfast to a company-wide session, the goal is the same: a clear idea and a next step.</p>
        </div>
        <IconCards items={WHO} />
      </section>

      <StepsBand
        eyebrow="How it works"
        title={
          <>
            From the brief
            <br />
            to the <em>room.</em>
          </>
        }
        aside="Four steps from your first enquiry to the session itself."
        steps={STEPS}
      />

      <FaqSection items={[FAQ[4], FAQ[5], FAQ[6]]} intro="Answers about formats, tailoring and booking George for your event." />

      <ClosingCta />
    </div>
  );
}
