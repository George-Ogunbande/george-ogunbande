// Turns one Brevo webhook event into what the site records. Pure, so the tests run it offline.
export type Delivery = "accepted" | "deferred" | "delivered" | "soft_bounce" | "bounced" | "blocked" | "spam" | "failed";
export type Parsed = {
  messageId: string | null;
  email: string | null;
  at: string;
  delivery: Delivery | null;
  opened: boolean;
  clicked: boolean;
  // Set when this address must not get marketing email any more.
  stop: string | null;
};

const DELIVERY: Record<string, Delivery> = {
  request: "accepted", sent: "accepted", deferred: "deferred", delivered: "delivered", soft_bounce: "soft_bounce", softbounce: "soft_bounce",
  hard_bounce: "bounced", hardbounce: "bounced", invalid_email: "bounced", invalid: "bounced", blocked: "blocked", spam: "spam", complaint: "spam", error: "failed",
};
const STOP: Record<string, string> = {
  hard_bounce: "Address bounced", hardbounce: "Address bounced", invalid_email: "Address bounced", invalid: "Address bounced",
  spam: "Marked as spam", complaint: "Marked as spam", unsubscribed: "Unsubscribed in Brevo", unsubscribe: "Unsubscribed in Brevo",
};
// Events can arrive out of order. A later stage is never replaced by an earlier one.
export const RANK: Record<Delivery, number> = { accepted: 0, deferred: 1, soft_bounce: 2, failed: 3, blocked: 4, bounced: 4, delivered: 5, spam: 6 };

export function parseEvent(e: unknown): Parsed | null {
  if (!e || typeof e !== "object") return null;
  const v = e as Record<string, unknown>;
  const name = String(v.event ?? "").toLowerCase();
  if (!name) return null;
  const email = typeof v.email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim()) ? v.email.trim().toLowerCase() : null;
  const seconds = Number(v.ts_event ?? v.ts_epoch ?? v.ts);
  // Some events carry milliseconds.
  const ms = seconds > 1e12 ? seconds : seconds * 1000;
  const at = Number.isFinite(ms) && ms > 0 ? new Date(ms).toISOString() : new Date().toISOString();
  const opened = ["opened", "unique_opened"].includes(name);
  return { messageId: typeof v["message-id"] === "string" ? v["message-id"] : null, email, at, delivery: DELIVERY[name] ?? null, opened, clicked: name === "click", stop: STOP[name] ?? null };
}
