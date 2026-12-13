import { ogCard, OG_SIZE } from "@/lib/og-card";

export const alt = "The Client Engine with George Ogunbande";
export const size = OG_SIZE;
export const contentType = "image/png";

export default function Image() {
  return ogCard({ kicker: "THE CLIENT ENGINE", title: "Costs are up.", accent: "Your customers should be too.", line: "Answer every lead, follow up every quote, bring past customers back.", path: "/client-engine" });
}
