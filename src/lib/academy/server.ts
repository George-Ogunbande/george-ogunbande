import "server-only";
import { createClient } from "@/lib/supabase/server";
import { sessionUser } from "@/lib/supabase/session";
import { getAcademy } from "./content";

export type Viewer = { id: string; email: string } | null;

export type Access = {
  // Courses the learner has Pro for (slugs). "all" in the set means every course.
  pro: Set<string>;
  allAccess: boolean;
  // Active All-Access subscription, for the "Manage subscription" link.
  subscription: boolean;
};

const ACTIVE = new Set(["active", "trialing", "past_due"]);

export async function getViewer(): Promise<Viewer> {
  const supabase = await createClient();
  const user = await sessionUser(supabase);
  return user ? { id: user.id, email: user.email } : null;
}

// What a signed-in learner has paid for. Refunded purchases and ended subscriptions don't count.
export async function getAccess(userId: string | undefined): Promise<Access> {
  const empty: Access = { pro: new Set(), allAccess: false, subscription: false };
  if (!userId) return empty;
  const supabase = await createClient();
  const { data } = await supabase.from("academy_access").select("plan, course, status, refunded_at, current_period_end").eq("user_id", userId);
  const out = empty;
  for (const r of data ?? []) {
    if (r.refunded_at) continue;
    if (r.plan === "pro" && r.course && r.status === "active") out.pro.add(r.course);
    if (r.plan === "program" && r.status === "active") out.allAccess = true;
    if (r.plan === "all_access" && ACTIVE.has(r.status) && (!r.current_period_end || new Date(r.current_period_end) > new Date())) {
      out.allAccess = true;
      out.subscription = true;
    }
  }
  if (out.allAccess) for (const c of (await getAcademy()).courses) out.pro.add(c.slug);
  return out;
}

// Lesson numbers the learner has finished in one course.
export async function getProgress(userId: string | undefined, course: string): Promise<Set<number>> {
  if (!userId) return new Set();
  const supabase = await createClient();
  const { data } = await supabase.from("academy_progress").select("lesson").eq("user_id", userId).eq("course", course);
  return new Set((data ?? []).map((r) => r.lesson));
}

// Finished-lesson counts per course, for the library cards.
export async function getAllProgress(userId: string | undefined): Promise<Record<string, number>> {
  if (!userId) return {};
  const supabase = await createClient();
  const { data } = await supabase.from("academy_progress").select("course").eq("user_id", userId);
  const out: Record<string, number> = {};
  for (const r of data ?? []) out[r.course] = (out[r.course] ?? 0) + 1;
  return out;
}

// When Stripe sends a buyer back (?paid=...&session_id=...), save the purchase at once rather than waiting for the
// webhook. Only the buyer's own session counts.
export async function confirmReturn(sessionId: string | undefined, viewerId: string | undefined) {
  if (!sessionId || !viewerId || !/^cs_[\w]+$/.test(sessionId)) return false;
  const { stripe, stripeReady, recordCheckout } = await import("@/lib/stripe");
  if (!stripeReady()) return false;
  try {
    const session = await stripe().checkout.sessions.retrieve(sessionId);
    if (session.metadata?.user_id !== viewerId) return false;
    return await recordCheckout(session);
  } catch {
    return false;
  }
}
