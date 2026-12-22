import type { Metadata } from "next";
import { pageContent } from "@/lib/site-content/server";
import { Accent, Band, Bio, Cta, Faq, Hero, Portrait, Tag, Trio } from "../funnel/parts";
import { ApplicationForm } from "../ApplicationForm";

export const metadata: Metadata = {
  title: { absolute: "Client Engine Accelerator | George Ogunbande" },
  description: "Bring your last five enquiries. Over six weeks and three private sessions, build a follow-up process with George Ogunbande. CAD $1,997 founding-client fee.",
  alternates: { canonical: "/accelerator" },
};

// The six-week Accelerator, as in design review file 04-accelerator.html (22 Dec 2026).
// The application form keeps its wording in Admin > Website pages > Accelerator.
export default async function AcceleratorPage() {
  const c = await pageContent("accelerator");
  return (
    <div className="ge ge-ce gf">
      <Hero
        tag="Client Engine Accelerator · Private advisory"
        title="Bring your last five enquiries. *Build a follow-up process with me.*"
        intro={
          <>
            <p className="gf-intro">Over six weeks, we’ll trace where those conversations stopped, write your replies and test the process with real prospects and past clients.</p>
            <div className="gf-price">
              <b>$1,997</b>
              <span>
                CAD · Founding-client fee
                <br />
                Six weeks · Three private sessions
              </span>
            </div>
          </>
        }
        media={<Portrait />}
        actions={<Cta href="#apply">Apply for the Accelerator</Cta>}
      />
      <Trio
        tag="Your six-week roadmap"
        title="What we’ll *build together.*"
        items={[
          { b: "WEEKS 1–2", h: "Capture every lead", p: "In session one, we audit your last five enquiries. You set up a lead tracker with a named owner, response time and next step." },
          { b: "WEEKS 3–4", h: "Follow through", p: "In session two, we refine your proposal follow-up. You test the messages and set check-in dates for previous clients." },
          { b: "WEEKS 5–6", h: "Measure progress", p: "Compare response times, bookings and returning clients. In session three, we agree on your next 90 days." },
        ]}
      />
      <section className="gr-sec gr-paper">
        <div className="gr-wrap">
          <Tag>Inside a working session · Example</Tag>
          <h2>
            <Accent text="What would you send *after the quote?*" />
          </h2>
          <p className="gf-lead">Suppose a client needs a new website before a September launch. Instead of sending another “just checking in”, we’d build the follow-up around their deadline.</p>
          <div className="gf-ledger">
            {[
              ["Before sending", "Agree on a decision date with the buyer.", "Proposal tracker"],
              ["On that date", "“Is September still the target? If it is, could we review the two launch options on Thursday?”", "Follow-up template"],
              ["After the reply", "Record the decision and put the next action on someone’s calendar.", "Weekly review"],
            ].map(([when, what, tool]) => (
              <div key={when}>
                <span>{when}</span>
                <span>{what}</span>
                <span>{tool}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
      <Trio
        tag="What you take away"
        title="Keep using it *after week six.*"
        items={[
          { b: "01 · CLIENT JOURNEY", h: "A map of your process", p: "See where each enquiry came from, who owns it and which step needs attention." },
          { b: "02 · MESSAGES", h: "Replies in your voice", p: "Adapt the follow-up and rebooking messages we write together for your next conversation." },
          { b: "03 · MEASUREMENT", h: "A 90-day roadmap", p: "Use your tracking sheet to review enquiries, bookings and repeat business each week." },
        ]}
      />
      <Bio />
      <Band
        title="One clear investment. *CAD $1,997.*"
        text="Includes three private 60-minute sessions, a personalized audit, response and retention templates, automation recommendations, a tracking sheet and your 90-day roadmap."
        href="#apply"
        button="Apply for the Accelerator"
      />
      <Faq
        items={[
          ["Who should apply?", "Established coaches, consultants and service businesses already receiving enquiries, with time to implement changes between sessions."],
          ["Do you install software for me?", "You implement with guidance. Custom installation, software fees, advertising, content production and ongoing management are outside this engagement."],
          ["Do I need a scorecard first?", "No. You can apply directly. If you already completed the scorecard in this browser, your scores accompany the application."],
          ["What happens after I apply?", "George reviews fit before inviting applicants to a conversation. Applying is free. Scope, payment and scheduling are agreed before work begins. Sales and revenue are not guaranteed."],
        ]}
      />
      <section className="gr-sec gr-soft" id="apply">
        <div className="gr-wrap gf-apply">
          <ApplicationForm
            kind="accelerator"
            t={{ title: c.t("formTitle"), note: c.t("formNote"), button: c.t("formButton"), doneTitle: c.t("doneTitle"), doneText: c.t("doneText") }}
          />
        </div>
      </section>
    </div>
  );
}
