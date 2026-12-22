import type { Metadata } from "next";
import { Accent, Band, Bio, Cta, Faq, Film, Hero, Tag, Trio } from "../funnel/parts";
import { SampleReport } from "../funnel/client";

export const metadata: Metadata = {
  title: { absolute: "Client Engine Scorecard | George Ogunbande" },
  description: "Take the free Client Engine Scorecard. Answer 12 questions and see your strongest and weakest areas in about two minutes.",
  alternates: { canonical: "/scorecard" },
};

const START = "/scorecard/start";

// Scorecard overview, as in design review file 02-scorecard.html (22 Dec 2026). The questions are at /scorecard/start.
export default function ScorecardLanding() {
  return (
    <div className="ge ge-ce gf">
      <Hero
        tone="is-funnel"
        tag="For coaches, consultants & service businesses"
        title="Where are you *losing clients?*"
        intro={
          <>
            <p className="gf-intro">A quiet inbox. A quote that went unanswered. A happy client who never came back. Which one should you tackle first?</p>
            <p className="gf-promise">Take the free Client Engine Scorecard. Answer 12 questions and see your strongest and weakest areas in about two minutes.</p>
          </>
        }
        media={<Film />}
        actions={
          <>
            <Cta href={START}>Take my free scorecard</Cta>
            <small>12 questions · 2 minutes · Instant results</small>
          </>
        }
      />

      <Trio
        tag="The three areas we check"
        title="Where do clients *slip away?*"
        items={[
          { b: "01 · FILL", h: "You rely on referrals", p: "When a referral comes in, you know what to do. What happens in a month when nobody sends one? Four questions check how new people find you and get in touch." },
          { b: "02 · FOLLOW UP", h: "You hear “Let me think”", p: "A prospect asks for pricing while you’re with a client. Who replies, how quickly, and what happens if the prospect goes quiet?" },
          { b: "03 · KEEP", h: "You keep starting over", p: "A happy customer leaves. Will anyone notice if they don’t come back? See whether repeat business depends on the client remembering you." },
        ]}
      />

      <section className="gr-sec gr-soft">
        <div className="gr-wrap">
          <Tag>Inside the scorecard</Tag>
          <h2>
            <Accent text="What would your *score reveal?*" />
          </h2>
          <p className="gf-lead">Choose a business to see an example. Your own results come from your answers.</p>
          <SampleReport />
          <div className="gf-after">
            <Cta href={START}>Take my free scorecard</Cta>
          </div>
        </div>
      </section>

      <Trio
        tag="How it works"
        title="From your first answer *to your results.*"
        items={[
          { b: "01", h: "Save your place", p: "Enter your first name and email. We save each answer, so you can come back if a client calls. Reminder emails are optional." },
          { b: "02", h: "Answer 12 questions", p: "Think about your last few enquiries. Choose what usually happens on a busy day. You won’t need revenue figures or client names." },
          { b: "03", h: "See what needs attention", p: "Get a score out of 100 and three separate scores out of eight. Your results highlight a specific habit worth examining." },
        ]}
      />

      <Bio />

      <Faq
        items={[
          ["Is this for my business?", "It’s designed for coaches, consultants and service business owners who already handle enquiries or serve clients. If you haven’t started selling yet, some questions may be hard to judge."],
          ["Why do you ask for my email?", "Your name and email connect your answers to your saved assessment. If you opt in, we can send up to three reminders over three days if you leave early."],
          ["How do you calculate the score?", "Each answer earns 0, 1 or 2 points. Four questions per area give you up to 8 points each. We divide your total by 24 and round it to a score out of 100. It reflects your answers and can’t predict revenue."],
          ["Do I have to book a call to see my score?", "No. Your results appear as soon as you finish. If you want help interpreting them, you can apply for a complimentary 30-minute Client Growth Breakthrough Session."],
          ["What happens on the call?", "Bring a recent enquiry. George will help you trace what happened, identify where the conversation stalled and choose three actions for the next 30 days. No purchase is required."],
        ]}
      />

      <Band
        title="Think of the last person *who asked your price.*"
        text="Do you know what happened next? Take two minutes to see which part of your process needs attention."
        href={START}
        button="Take my free scorecard"
      />
    </div>
  );
}
