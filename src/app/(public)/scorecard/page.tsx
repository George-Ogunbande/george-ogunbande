import type { Metadata } from "next";
import { isLive } from "@/lib/academy/catalog";
import { getAcademy } from "@/lib/academy/content";
import { AcademyFooter, WorkshopBand } from "../courses/AcademyBits";
import { Scorecard } from "./Scorecard";
import "../courses/academy.css";

export const metadata: Metadata = {
  title: "The 3-minute customer scorecard",
  description: "Ten quick questions about how your business gets and keeps customers. See where you're leaking, and which free course fixes it first.",
  alternates: { canonical: "/scorecard" },
};

// The 3-minute scorecard linked from the menu and the course library: ten statements, a score, and the free course
// for the weakest area.
export default async function ScorecardPage() {
  const courses = (await getAcademy()).courses.map((c) => ({ slug: c.slug, no: c.no, title: c.title, tagline: c.tagline, live: isLive(c) }));
  return (
    <div className="ga">
      <section className="ga-hero" style={{ gridTemplateColumns: "1fr", paddingBottom: 32 }}>
        <div>
          <p className="ga-eyebrow">Autopilot Academy · Free scorecard</p>
          <h1>How well does your business get and keep customers?</h1>
          <p className="ga-lead">Ten quick statements, about three minutes. Answer honestly and you&apos;ll see where customers are slipping away, and which free course fixes it first.</p>
        </div>
      </section>
      <section className="ga-sec" style={{ paddingTop: 0 }}>
        <Scorecard courses={courses} />
      </section>
      <WorkshopBand />
      <AcademyFooter />
    </div>
  );
}
