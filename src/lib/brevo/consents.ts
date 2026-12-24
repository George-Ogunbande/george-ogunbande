import type { Scope } from "./routing";

// The exact words shown beside each opt-in, by version. The version is saved with every consent record, so what a
// person agreed to can always be looked up. When wording on a form changes, add a new version here; never edit one.
export const WORDING: Record<string, { scope: Scope; text: string }> = {
  "footer-2026-12": { scope: "newsletter", text: "Get George’s notes by email" },
  "waitlist-2026-12": { scope: "newsletter", text: "Also email me George's notes on getting and keeping clients. Unsubscribe anytime." },
  "workshop-2026-12": { scope: "newsletter", text: "Also email me George's notes on getting and keeping clients, plus future workshops and offers." },
  "tips-2026-12": { scope: "tips", text: "Send me occasional Client Engine tips from George Ogunbande. I can unsubscribe anytime." },
  "reminders-2026-12": { scope: "scorecard_reminders", text: "If I leave early, email me up to three reminders over the next two days." },
  "followup-2026-12": { scope: "scorecard_followup", text: "Email me my results and follow-up ideas from George Ogunbande over the next week. I can unsubscribe anytime." },
  "after-session-2026-12": { scope: "breakthrough_followup", text: "After my session, email me about putting the plan to work and the Accelerator. I can unsubscribe anytime." },
  "after-session-staff-2026-12": { scope: "breakthrough_followup", text: "Agreed during the session and recorded by staff." },
  "chapter-2026-12": { scope: "smbb_chapter", text: "Also send me George’s notes on business, branding and leadership." },
  "reader-2026-12": { scope: "smbb_reader", text: "Send me George’s reader notes for Small Money Big Brand. I can unsubscribe anytime." },
};
