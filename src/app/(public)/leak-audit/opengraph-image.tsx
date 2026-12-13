import { ogCard, OG_SIZE } from "@/lib/og-card";

export const alt = "Free 15-minute leak audit with George Ogunbande";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard({ kicker: "FREE 15-MINUTE LEAK AUDIT", title: "Find the leak.", accent: "Get the fix.", line: "A short call with George. Leave with one fix to make this week.", path: "/leak-audit" });
}
