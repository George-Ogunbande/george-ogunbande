"use server";
import { refresh } from "next/cache";
import { after } from "next/server";
import { audit, requireAdmin } from "@/lib/admin";
import type { FormState } from "@/lib/form-state";
import type { Json } from "@/lib/database.types";
import { holdReason } from "@/lib/brevo/config";
import { dispatchOutbox } from "@/lib/brevo/outbox";
import { LIST, plan } from "@/lib/brevo/routing";
import { queueFor } from "@/lib/brevo/record";
import { saveBooking, type BookingOutcome, type BookingType } from "@/lib/client-engine/bookings";
import { SESSION_ZONE } from "@/lib/client-engine/zone";
import { zonedToUtc } from "@/lib/scheduling";
import { stripe, stripeReady } from "@/lib/stripe";
import { isUuid, text } from "@/lib/validate";

const SAID: Record<BookingOutcome, FormState> = {
  applied: { ok: "Saved." },
  repeat: { error: "That was already saved." },
  stale: { error: "That doesn't fit the session as it stands now. Refresh and check its time and status." },
  taken: { error: "That time was taken." },
  unknown: { error: "That session no longer exists." },
  error: { error: "Couldn't save. Please try again." },
};

function when(fd: FormData) {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(text(fd.get("time"), 20));
  return m ? zonedToUtc(+m[1], +m[2], +m[3], +m[4] * 60 + +m[5], SESSION_ZONE) : NaN;
}

// A session agreed by email or booked with a provider that can't send callbacks.
export async function recordSession(_prev: FormState, fd: FormData): Promise<FormState> {
  const { admin, db } = await requireAdmin("users");
  const application = text(fd.get("application"), 40);
  const startsAt = when(fd);
  if (!isUuid(application)) return { error: "Choose an application." };
  if (!Number.isFinite(startsAt) || startsAt <= Date.now()) return { error: "Choose a date and time in the future." };
  const { data: app } = await db.from("ce_requests").select("id, email").eq("id", application).eq("kind", "apply-free").maybeSingle();
  if (!app?.email) return { error: "That application could not be found." };
  const { data: open } = await db.from("ce_bookings").select("id").eq("application", application).eq("status", "confirmed").limit(1);
  if (open?.length) return { error: "This person already has a session. Change its time instead." };
  const booking = crypto.randomUUID();
  const outcome = await saveBooking({ type: "confirmed", eventId: `staff:confirmed:${booking}`, booking, revision: 1, application, email: app.email, startsAt, provider: "staff" });
  if (outcome === "applied") {
    await audit(admin.id, "ce_session.record", { type: "ce_booking", id: booking });
    after(() => dispatchOutbox());
    refresh();
  }
  return SAID[outcome];
}

const MOVES: BookingType[] = ["rescheduled", "cancelled", "attended", "no_show"];

export async function changeSession(_prev: FormState, fd: FormData): Promise<FormState> {
  const { admin, db } = await requireAdmin("users");
  const { data: b } = await db.from("ce_bookings").select("*").eq("id", text(fd.get("id"), 100)).maybeSingle();
  if (!b) return SAID.unknown;
  const move = String(fd.get("move"));
  const agreed = fd.get("agreed") === "on";
  // They agreed to follow-up emails during the session.
  if (agreed && (move === "attended" || move === "agreed")) {
    const { error } = await db.rpc("ce_commit", {
      p: {
        email: b.email,
        consents: [{ scope: "breakthrough_followup", source: `staff:${admin.id}`, version: "after-session-staff-2026-12", outbox: b.status === "attended" ? [{ event: "consent.breakthrough_followup", event_id: null, action: "add", list: LIST.acceleratorFollowup, payload: { booking: b.id } }] : [] }],
      } as unknown as Json,
    });
    if (error) return SAID.error;
    if (move === "agreed") {
      await audit(admin.id, "ce_session.agreed", { type: "ce_booking", id: b.id });
      after(() => dispatchOutbox());
      refresh();
      return { ok: "Saved." };
    }
  }
  const type = MOVES.find((m) => m === move);
  if (!type) return { error: "Choose what happened." };
  const startsAt = type === "rescheduled" ? when(fd) : Date.parse(b.starts_at);
  if (type === "rescheduled" && (!Number.isFinite(startsAt) || startsAt <= Date.now())) return { error: "Choose a new date and time in the future." };
  if ((type === "attended" || type === "no_show") && startsAt > Date.now()) return { error: "The session hasn't started yet." };
  const revision = type === "rescheduled" ? b.revision + 1 : b.revision;
  const outcome = await saveBooking({ type, eventId: `staff:${type}:${b.id}:r${revision}`, booking: b.id, revision, application: b.application, email: b.email, startsAt, provider: "staff" });
  if (outcome === "applied") {
    await audit(admin.id, `ce_session.${type}`, { type: "ce_booking", id: b.id });
    after(() => dispatchOutbox());
    refresh();
  }
  return SAID[outcome];
}

// Marks an Accelerator applicant as a paid client, but only once Stripe itself confirms the payment.
export async function verifyAcceleratorPayment(_prev: FormState, fd: FormData): Promise<FormState> {
  const { admin, db } = await requireAdmin("users");
  const application = text(fd.get("application"), 40);
  const id = text(fd.get("payment"), 200);
  if (!isUuid(application)) return { error: "Choose an application." };
  if (!/^(pi|cs)_[A-Za-z0-9_]+$/.test(id)) return { error: "Paste the Stripe payment id. It starts with pi_ or cs_." };
  if (!stripeReady()) return { error: "Stripe isn't connected, so the payment can't be checked." };
  const { data: app } = await db.from("ce_requests").select("id, email").eq("id", application).eq("kind", "apply").maybeSingle();
  if (!app?.email) return { error: "That application could not be found." };
  let payment: string, amount: number, currency: string;
  try {
    const cs = id.startsWith("cs_") ? await stripe().checkout.sessions.retrieve(id) : null;
    const ref = cs ? (typeof cs.payment_intent === "string" ? cs.payment_intent : cs.payment_intent?.id) : id;
    if (!ref) return { error: "Stripe shows no payment for that checkout." };
    const pi = await stripe().paymentIntents.retrieve(ref);
    if (pi.status !== "succeeded" || pi.amount_received <= 0) return { error: "Stripe says this payment hasn't gone through." };
    [payment, amount, currency] = [pi.id, pi.amount_received, pi.currency.toUpperCase()];
  } catch {
    return { error: "Stripe doesn't recognise that payment id." };
  }
  // The payment id is the key, so one payment can only ever count for one client.
  const { error } = await db.from("ce_payments").insert({ id: payment, application, email: app.email, amount_minor: amount, currency, verified_by: admin.id });
  if (error) return { error: error.code === "23505" ? "That payment is already recorded." : "Couldn't save. Please try again." };
  await db.from("ce_requests").update({ status: "paid" }).eq("id", application);
  await queueFor(app.email, plan.paid(payment));
  await audit(admin.id, "ce_payment.verify", { type: "ce_request", id: application }, { payment });
  refresh();
  return { ok: `Payment of ${(amount / 100).toLocaleString("en-CA", { style: "currency", currency })} confirmed with Stripe.` };
}

export async function settleQueued(_prev: FormState, fd: FormData): Promise<FormState> {
  const { admin, db } = await requireAdmin("users");
  const seq = Number(fd.get("seq"));
  const retry = fd.get("move") === "retry";
  const patch = retry ? { status: "pending", tries: 0, retry_at: null, done_at: null } : { status: "suppressed", note: "Dismissed by staff" };
  const { data } = await db.from("brevo_outbox").update(patch).eq("seq", seq).eq("status", "review").select("seq");
  if (!data?.length) return { error: "That was already handled." };
  await audit(admin.id, retry ? "brevo_outbox.retry" : "brevo_outbox.dismiss", { type: "brevo_outbox", id: String(seq) });
  if (retry) after(() => dispatchOutbox());
  refresh();
  return { ok: retry ? "It will be sent again." : "Dismissed." };
}

export async function sendQueued(): Promise<FormState> {
  await requireAdmin("users");
  const held = holdReason();
  if (held) return { error: `Nothing was sent: ${held}.` };
  const r = await dispatchOutbox();
  refresh();
  return { ok: `${r.sent} sent, ${r.suppressed} not needed, ${r.pending} to retry, ${r.review} to review.` };
}
