import "server-only";
import Stripe from "stripe";
import { createAdminClient } from "@/lib/supabase/admin";

// Stripe for academy payments (CAD). Needs STRIPE_SECRET_KEY, and STRIPE_WEBHOOK_SECRET for /api/stripe/webhook.
export const stripeReady = () => !!process.env.STRIPE_SECRET_KEY;

let client: Stripe | null = null;
export function stripe() {
  if (!client) client = new Stripe(process.env.STRIPE_SECRET_KEY ?? "");
  return client;
}

export type AcademyPlan = "pro" | "all_access" | "program";

type Meta = { user_id?: string; plan?: string; course?: string; interval?: string };

// Saves a finished academy checkout as access. Called by the webhook and again when the buyer lands back on the
// site, so access appears at once even if the webhook is a few seconds behind. Safe to run twice (keyed by session).
export async function recordCheckout(session: Stripe.Checkout.Session) {
  const m = (session.metadata ?? {}) as Meta;
  if (!m.user_id || !m.plan || !["pro", "all_access", "program"].includes(m.plan)) return false;
  if (session.status !== "complete" || (session.mode === "payment" && session.payment_status !== "paid")) return false;

  const subId = typeof session.subscription === "string" ? session.subscription : session.subscription?.id ?? null;
  let periodEnd: string | null = null;
  let status = "active";
  if (subId) {
    const sub = await stripe().subscriptions.retrieve(subId);
    status = sub.status;
    const end = sub.items.data[0]?.current_period_end;
    periodEnd = end ? new Date(end * 1000).toISOString() : null;
  }

  const db = createAdminClient();
  const { error } = await db.from("academy_access").upsert(
    {
      user_id: m.user_id,
      plan: m.plan,
      course: m.plan === "pro" ? m.course ?? null : null,
      interval: m.interval === "month" || m.interval === "year" ? m.interval : null,
      status,
      amount_minor: session.amount_total ?? null,
      currency: session.currency ?? null,
      stripe_customer: typeof session.customer === "string" ? session.customer : session.customer?.id ?? null,
      stripe_session: session.id,
      stripe_subscription: subId,
      current_period_end: periodEnd,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "stripe_session" },
  );
  if (error) console.error("academy access not saved:", error.message);
  // Also a payments row, so Finance, the dashboard and the user's page count it. Keyed by the session, so it's
  // only ever recorded once.
  await recordPayment({
    userId: m.user_id,
    plan: m.plan as AcademyPlan,
    course: m.plan === "pro" ? (m.course ?? null) : null,
    amount: session.amount_total ?? 0,
    currency: session.currency ?? "cad",
    reference: session.id,
    label: m.plan === "pro" ? `Pro: ${m.course ?? "course"}` : m.plan === "program" ? "Customer Growth Program" : `All-Access (${m.interval === "year" ? "yearly" : "monthly"})`,
  });
  return !error;
}

async function recordPayment(p: { userId: string; plan: AcademyPlan; course: string | null; amount: number; currency: string; reference: string; label: string }) {
  if (p.amount <= 0) return;
  const db = createAdminClient();
  let label = p.label;
  if (p.course) {
    const { data } = await db.from("academy_courses").select("title").eq("slug", p.course).maybeSingle();
    if (data) label = `Pro: ${data.title}`;
  }
  const { error } = await db.from("payments").upsert(
    {
      user_id: p.userId,
      amount_minor: p.amount,
      currency: p.currency.toUpperCase(),
      provider: "stripe",
      reference: p.reference,
      status: "success",
      paid_at: new Date().toISOString(),
      academy_plan: p.plan,
      academy_course: p.course,
      item_label: label,
    },
    { onConflict: "reference", ignoreDuplicates: true },
  );
  if (error) console.error("academy payment not recorded:", error.message);
}

// All-Access renewals (each month or year after the first) are new payments too.
export async function recordRenewal(invoice: Stripe.Invoice) {
  if (invoice.billing_reason !== "subscription_cycle" || !invoice.amount_paid) return;
  const subId = invoice.parent?.subscription_details?.subscription;
  const id = typeof subId === "string" ? subId : subId?.id;
  if (!id) return;
  const { data: access } = await createAdminClient().from("academy_access").select("user_id, interval").eq("stripe_subscription", id).maybeSingle();
  if (!access) return;
  await recordPayment({
    userId: access.user_id,
    plan: "all_access",
    course: null,
    amount: invoice.amount_paid,
    currency: invoice.currency,
    reference: invoice.id ?? `inv-${Date.now()}`,
    label: `All-Access renewal (${access.interval === "year" ? "yearly" : "monthly"})`,
  });
}

// Keeps an All-Access row in step with its subscription (renewed, past due, cancelled).
export async function syncSubscription(sub: Stripe.Subscription) {
  const end = sub.items.data[0]?.current_period_end;
  await createAdminClient()
    .from("academy_access")
    .update({ status: sub.status, current_period_end: end ? new Date(end * 1000).toISOString() : null, updated_at: new Date().toISOString() })
    .eq("stripe_subscription", sub.id);
}

// A refunded one-time purchase loses its access (Refund Policy: access is removed once a refund is made).
export async function markRefunded(paymentIntent: string) {
  const sessions = await stripe().checkout.sessions.list({ payment_intent: paymentIntent, limit: 1 });
  const s = sessions.data[0];
  if (!s) return;
  await createAdminClient().from("academy_access").update({ refunded_at: new Date().toISOString(), status: "refunded", updated_at: new Date().toISOString() }).eq("stripe_session", s.id);
  await createAdminClient().from("payments").update({ status: "refunded" }).eq("reference", s.id);
}
