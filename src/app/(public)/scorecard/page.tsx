import type { Metadata } from "next";
import { isLive } from "@/lib/academy/catalog";
import { getAcademy } from "@/lib/academy/content";
import { AcademyFooter, WorkshopBand } from "../courses/AcademyBits";
import { Scorecard } from "./Scorecard";
import { pageContent } from "@/lib/site-content/server";
import "../courses/academy.css";

export async function generateMetadata(): Promise<Metadata> {
  const c = await pageContent("scorecard");
  return { title: c.t("metaTitle"), description: c.t("metaDescription"), alternates: { canonical: "/scorecard" } };
}

// The 3-minute scorecard linked from the menu and the course library: ten statements, a score, and the free course
// for the weakest area.
export default async function ScorecardPage() {
  const [academy, c] = await Promise.all([getAcademy(), pageContent("scorecard")]);
  const questions = c
    .i("questions")
    .map((q) => ({ course: Math.min(5, Math.max(1, parseInt(q.course, 10) || 1)), text: q.text }))
    .filter((q) => q.text);
  const courses = academy.courses.map((c) => ({ slug: c.slug, no: c.no, title: c.title, tagline: c.tagline, live: isLive(c) }));
  return (
    <div className="ga">
      <section className="ga-hero" style={{ gridTemplateColumns: "1fr", paddingBottom: 32 }}>
        <div>
          <p className="ga-eyebrow">{c.t("eyebrow")}</p>
          <h1>{c.t("title")}</h1>
          <p className="ga-lead">{c.t("lead")}</p>
        </div>
      </section>
      <section className="ga-sec" style={{ paddingTop: 0 }}>
        <Scorecard courses={courses} text={{ questions, areas: c.l("areas"), strong: c.t("strong"), solid: c.t("solid"), weak: c.t("weak") }} />
      </section>
      <WorkshopBand />
      <AcademyFooter />
    </div>
  );
}
