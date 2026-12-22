import type { Metadata } from "next";
import { pageContent } from "@/lib/site-content/server";
import { Cta, Hero, Portrait, Trio } from "../funnel/parts";
import { ApplicationForm } from "../ApplicationForm";

export const metadata: Metadata = {
  title: { absolute: "Client Growth Breakthrough Session | George Ogunbande" },
  description: "A complimentary 30-minute session with George Ogunbande. Pinpoint where you’re losing opportunities and choose three practical actions for the next 30 days.",
  alternates: { canonical: "/breakthrough" },
};

// The complimentary 30-minute session, as in design review file 03-breakthrough.html (22 Dec 2026).
// The application form keeps its wording in Admin > Website pages > Breakthrough.
export default async function BreakthroughPage() {
  const c = await pageContent("breakthrough");
  return (
    <div className="ge ge-ce gf">
      <Hero
        tone="is-session"
        tag="Client Growth Breakthrough Session"
        title="What’s stopping you from *getting clients consistently?*"
        intro={<p className="gf-intro">Join George Ogunbande for a complimentary 30-minute session. We’ll pinpoint where you’re losing opportunities and choose three practical actions for the next 30 days.</p>}
        media={<Portrait />}
        actions={
          <>
            <Cta href="#apply">Apply for my complimentary session</Cta>
            <small>30 minutes · No obligation · By application</small>
          </>
        }
      />
      <Trio
        tag="Your 30 minutes with George"
        title="What we’ll *work through together*"
        items={[
          { b: "0–10 MIN", h: "Review your results", p: "Bring your scorecard if you have one. We’ll look at how people find you, what happens after they enquire and why clients come back." },
          { b: "10–20 MIN", h: "Find the biggest gap", p: "Are too few people reaching out? Do quotes go unanswered? Are past clients drifting away? We’ll focus on the issue that matters most to your business." },
          { b: "20–30 MIN", h: "Choose three actions", p: "We’ll agree on three changes you can make in the next 30 days. If you want help putting them in place, we can discuss whether the six-week Accelerator at CAD $1,997 fits your goals." },
        ]}
      >
        <Cta href="#apply">Apply for my complimentary session</Cta>
      </Trio>
      <section className="gr-sec gr-soft" id="apply">
        <div className="gr-wrap gf-apply">
          <ApplicationForm
            kind="breakthrough"
            t={{ title: c.t("formTitle"), note: c.t("formNote"), button: c.t("formButton"), doneTitle: c.t("doneTitle"), doneText: c.t("doneText") }}
          />
        </div>
      </section>
    </div>
  );
}
