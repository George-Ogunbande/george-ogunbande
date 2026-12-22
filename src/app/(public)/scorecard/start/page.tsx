import type { Metadata } from "next";
import { Scorecard, type ScorecardText } from "../Scorecard";
import { pageContent } from "@/lib/site-content/server";
import { QUESTION_COUNT } from "@/lib/scorecard";
import { PAGES } from "@/lib/site-content/pages";
import "../../engine.css";
import "../../funnel/funnel.css";

export async function generateMetadata(): Promise<Metadata> {
  const c = await pageContent("scorecard");
  return {
    title: c.t("metaTitle"),
    description: c.t("metaDescription"),
    alternates: { canonical: "/scorecard/start" },
    openGraph: { title: `${c.t("metaTitle")} | George Ogunbande`, description: c.t("metaDescription") },
  };
}

const KEYS = [
  "eyebrow", "title", "lead", "startButton", "startNote", "startExplain", "footLead", "footLink",
  "coachEyebrow", "coachTitle", "coachLead", "coachButton",
  "gateEyebrow", "gateTitle", "gateText", "consent", "gateButton", "gateNote",
  "weakLabel", "aheadLabel", "fixLabel", "ctaTitle", "ctaText", "ctaButton", "ctaNote", "retake",
  "getHead", "getBody", "getFix", "followHead", "followBody", "followFix", "keepHead", "keepBody", "keepFix", "aheadHead", "aheadBody", "aheadFix",
] as const;

// The Client Engine Scorecard (developer handoff v1): 12 questions, email capture, results with the weakest of the
// three systems and one fix, then the free breakthrough session. Wording lives in Admin > Website pages > Scorecard.
export default async function ScorecardPage() {
  const c = await pageContent("scorecard");
  const text = Object.fromEntries(KEYS.map((k) => [k, c.t(k)])) as Omit<ScorecardText, "systems" | "businessTypes">;
  // Always 12 questions: any missing in Admin fall back to the launch wording, so scoring stays 4 per system.
  const defaults = (PAGES.scorecard.sections.find((s) => s.title === "Questions")?.fields[0].def ?? []) as Record<string, string>[];
  const saved = c.i("questions");
  const questions = Array.from({ length: QUESTION_COUNT }, (_, i) => {
    const q = saved[i]?.q && saved[i]?.a0 && saved[i]?.a1 && saved[i]?.a2 ? saved[i] : defaults[i];
    return { q: q.q, a: [q.a0, q.a1, q.a2] as [string, string, string] };
  });
  const systems = c.l("systems").length === 3 ? c.l("systems") : ["Get clients", "Follow up", "Keep clients"];
  return (
    <div className="ge is-white">
      <Scorecard questions={questions} text={{ ...text, systems, businessTypes: c.l("businessTypes") }} />
    </div>
  );
}
