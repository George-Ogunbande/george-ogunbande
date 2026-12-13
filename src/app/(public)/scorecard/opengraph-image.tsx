import { ogCard, OG_SIZE } from "@/lib/og-card";

export const alt = "Free Client Engine Scorecard: find where your business is leaking customers";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard({ kicker: "FREE 2-MINUTE SCORECARD", title: "Always chasing new customers?", accent: "Find where you're leaking.", line: "12 questions. Your weakest system. One fix for this week.", path: "/scorecard" });
}
