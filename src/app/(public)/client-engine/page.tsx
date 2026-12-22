import type { Metadata } from "next";
import { Accent, Band, Cta, Faq, Film, Hero, Tag } from "../funnel/parts";
import { FlowFunnel, SampleReport, ValueCalc } from "../funnel/client";

export const metadata: Metadata = {
  title: { absolute: "The Client Engine | George Ogunbande" },
  description: "If you stopped chasing clients today, where would your next one come from? See how people find you, where conversations stall and when to reconnect with past clients.",
  alternates: { canonical: "/client-engine" },
};

const START = "/scorecard/start";

// The Client Engine, as in design review file 01-client-engine.html (22 Dec 2026).
export default function ClientEnginePage() {
  return (
    <div className="ge ge-ce gf">
      <Hero
        tag="For coaches, consultants & service business owners"
        title="If you stopped chasing clients today, *where would your next one come from?*"
        intro={
          <>
            <p className="gf-intro">You’re good at what you do. So why does every quiet month send you back to square one?</p>
            <p className="gf-intro">The Client Engine helps you see how people find you, where conversations stall and when to reconnect with past clients.</p>
          </>
        }
        media={<Film />}
        actions={
          <>
            <Cta href={START}>Take my free scorecard</Cta>
            <small>Free · 12 questions · About 2 minutes · Instant results</small>
          </>
        }
      />
      <div className="gf-byline">
        <strong>George Ogunbande</strong>
        <span>
          Author of <i>Small Money Big Brand</i>
        </span>
        <span>Founder of FlatPurse</span>
      </div>
      <a href="#client-funnel" className="gf-jump">
        Try the interactive client funnel ↓
      </a>

      <section className="gr-sec">
        <div className="gr-wrap gf-scene">
          <div>
            <Tag>A familiar Friday</Tag>
            <h2>
              <Accent text="You were busy all week. *So why is next week empty?*" />
            </h2>
            <p>Before you spend more on ads, look at the conversations you already started. Here’s how a promising week can go quiet.</p>
          </div>
          <ol>
            <li>
              <b>MON</b>
              <div>
                <strong>“Are you taking new clients?”</strong>
                <p>You read the message between appointments. By the time you reply, they’ve booked elsewhere.</p>
              </div>
            </li>
            <li>
              <b>WED</b>
              <div>
                <strong>“Could you send a proposal?”</strong>
                <p>You send it that afternoon. Neither of you agrees on a time to talk it through.</p>
              </div>
            </li>
            <li>
              <b>FRI</b>
              <div>
                <strong>“We’d love to work with you again.”</strong>
                <p>The project wraps up. Nobody puts the next check-in on the calendar.</p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      <section id="client-funnel" className="gr-sec gr-soft" aria-labelledby="flowTitle">
        <div className="gr-wrap">
          <Tag>Interactive client funnel</Tag>
          <h2 id="flowTitle" tabIndex={-1}>
            <Accent text="Where do people *drop off?*" />
          </h2>
          <p className="gf-lead">Think of everyone who enquired in one past month. Follow that same group through to today, counting each person once per stage. Try an example or enter your own numbers.</p>
          <FlowFunnel />
          <div className="gf-next">
            <p>Some people may still be deciding. Take the free Scorecard to check which habits could be holding you back.</p>
            <Cta href={START}>Take my free scorecard</Cta>
          </div>
        </div>
      </section>

      <section className="gr-sec gr-paper">
        <div className="gr-wrap">
          <ValueCalc>
            <Tag>The cost of missed sales</Tag>
            <h2>
              <Accent text="What could those gaps *be worth?*" />
            </h2>
            <p>Use your best estimate of missed sales each month. Use only the sales you believe you could have won. Some people in the funnel may never have been a fit.</p>
          </ValueCalc>
        </div>
      </section>

      <section className="gr-sec">
        <div className="gr-wrap">
          <Tag>The Client Engine method</Tag>
          <h2>
            <Accent text="Give every conversation *a next step.*" />
          </h2>
          <div className="gf-method">
            {[
              ["01", "Fill", "Where did the last five enquiries come from?", "You get a referral and hope another one follows.", "Give each post or referral a clear next step. Record which source brings in people who are ready to talk.", "New enquiries by source"],
              ["02", "Follow Up", "Who’s waiting to hear from you?", "You send the quote and leave the next move to the buyer.", "Agree on a review date before sending the quote. Put one person in charge of the next conversation.", "Proposals with a follow-up date"],
              ["03", "Keep", "Who would work with you again?", "You finish the work and wait for the client to call again.", "Schedule a check-in at handover. Ask what changed for the client and what they need next.", "Clients who return or refer someone"],
            ].map(([no, h, q, today, process, track]) => (
              <article key={no}>
                <span>{no}</span>
                <h3>{h}</h3>
                <strong>{q}</strong>
                <dl>
                  <dt>Today</dt>
                  <dd>{today}</dd>
                  <dt>With a process</dt>
                  <dd>{process}</dd>
                </dl>
                <div>
                  <b>Track</b>
                  {track}
                </div>
              </article>
            ))}
          </div>
          <div className="gf-after">
            <Cta href={START}>Take my free scorecard</Cta>
          </div>
        </div>
      </section>

      <section className="gr-sec gr-soft">
        <div className="gr-wrap">
          <Tag>Inside the scorecard</Tag>
          <h2>
            <Accent text="What would your *score reveal?*" />
          </h2>
          <p className="gf-lead">Choose a business to see an example. Your own results come from your answers.</p>
          <SampleReport />
        </div>
      </section>

      <section className="gr-sec">
        <div className="gr-wrap gf-bio">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img loading="lazy" src="/author/george-portrait.jpg" alt="George Ogunbande" />
          <div>
            <Tag>Why I built the Client Engine</Tag>
            <h2>
              <Accent text="I’m George *Ogunbande.*" />
            </h2>
            <p>As the founder of FlatPurse, I care about a very practical question. What happens to the person asking for a quote while the owner is busy serving a client?</p>
            <p>
              In <i>Small Money Big Brand</i>, I write about making better use of what you already have. That’s where I’d start with your business, too.
            </p>
            <blockquote>Show me your last five enquiries. Can we tell what happened to each one, and who’s responsible for the next step?</blockquote>
          </div>
        </div>
      </section>

      <Band
        title="Which part needs *your attention first?*"
        text="Answer four questions each about finding clients, following up and keeping clients. See your overall score out of 100, three individual scores and the habit worth examining first."
        href={START}
        button="Take my free scorecard"
      />

      <Faq
        items={[
          ["Is the Client Engine software?", "It’s a method for organising how you attract, follow up with and keep clients. You can start with a calendar and a spreadsheet."],
          ["What’s the difference between the Client Engine and the Scorecard?", "The Client Engine is the method. The free Scorecard is a quick way to see which part of that method needs the most attention in your business."],
          ["Will this work if most of my clients come from referrals?", "Yes. Think about what happens after an introduction. How quickly do you respond? How do you know who needs a follow-up? Those are two of the habits the Scorecard checks."],
          ["What do I need to start?", "Enter your first name and email so your progress can be saved. You can opt into reminders if you leave early. You won’t need a credit card or any client names."],
          ["Do I need to book a call to see my results?", "No. You see your results after question 12. If you want to talk them through, you can apply for a free 30-minute Client Growth Breakthrough Session."],
          ["What happens if we work together?", "On the call, we’ll review a real enquiry, identify the biggest gap and agree on three actions for the next 30 days. If you’d like ongoing help, we can discuss the Client Engine Accelerator."],
        ]}
      />

      <section className="gr-sec gr-paper gf-end">
        <div className="gr-wrap">
          <h2>
            <Accent text="Think of the last quote *you sent.*" />
          </h2>
          <p>Do you know what happens next?</p>
          <Cta href={START}>Take my free scorecard</Cta>
        </div>
      </section>
    </div>
  );
}
