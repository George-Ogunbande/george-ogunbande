import "server-only";
import { randomUUID } from "node:crypto";
import { after } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { initializeTransaction, paystackReady, type VerifiedTransaction } from "@/lib/paystack";
import { siteUrl } from "@/lib/email/site";
import { emailAppointmentBooked, emailLatePayment } from "@/lib/email/appointments";
import { APPOINTMENT_COLUMNS, HOLD_MINUTES, mailFor, type AppointmentRow } from "@/lib/data/appointments";
import { getSessionType } from "@/lib/data/scheduling";
import { isUuid } from "@/lib/validate";

// Payments for paid calls. References start with CL so the shared Paystack webhook can tell them from shop orders.
export const CALL_REF = /^CL[A-Z0-9]{8,40}$/;
const newReference = () => `CL${randomUUID().replace(/-/g, "").slice(0, 20).toUpperCase()}`;
const HOUR = 3_600_000;

// Opens Paystack for a held booking and returns its payment page, or null if that wasn't possible. Each attempt uses
// a fresh reference, because Paystack won't take the same one twice. Opening it also extends the hold.
export async function paymentUrlFor(a: AppointmentRow, title: string): Promise<string | null> {
  if (!paystackReady() || a.status !== "pending_payment" || a.amount_minor <= 0) return null;
  const db = createAdminClient();
  const reference = newReference();
  const { data: held } = await db
    .from("appointments")
    .update({ payment_reference: reference, hold_until: new Date(Date.now() + HOLD_MINUTES * 60_000).toISOString() })
    .eq("id", a.id)
    .eq("status", "pending_payment")
    .select("id")
    .maybeSingle();
  if (!held) return null;
  const site = siteUrl();
  const init = await initializeTransaction({
    email: a.email,
    amountMinor: a.amount_minor,
    currency: a.currency,
    reference,
    callbackUrl: `${site}/api/consult/pay/callback`,
    metadata: {
      appointment_id: a.id,
      cancel_action: `${site}/consult/manage/${a.manage_token}`,
      custom_fields: [
        { display_name: "Name", variable_name: "name", value: a.name },
        { display_name: "Session", variable_name: "session", value: title.slice(0, 120) },
      ],
    },
  });
  return init.status && init.data ? init.data.authorization_url : null;
}

type Result = { ok: boolean; token?: string; reason?: string };

// Marks a verified Paystack charge as paid and confirms the booking. Safe to call more than once (the callback and
// the webhook both do): only the call that flips the booking does anything.
export async function fulfillAppointment(tx: VerifiedTransaction & { metadata?: { appointment_id?: unknown } | null }): Promise<Result> {
  const db = createAdminClient();
  let { data: a } = await db.from("appointments").select(APPOINTMENT_COLUMNS).eq("payment_reference", tx.reference).maybeSingle();
  // A payment made on an earlier attempt still finds its booking through the id Paystack kept with it.
  const id = tx.metadata?.appointment_id;
  if (!a && isUuid(id)) ({ data: a } = await db.from("appointments").select(APPOINTMENT_COLUMNS).eq("id", id).maybeSingle());
  if (!a) return { ok: false, reason: "unknown reference" };
  if (a.paid_at || a.status === "confirmed" || a.status === "completed" || a.status === "no_show") return { ok: true, token: a.manage_token };
  if (tx.status !== "success") return { ok: false, token: a.manage_token, reason: tx.status };

  const title = (await getSessionType(a.session_type_id))?.title ?? "Call";
  if (tx.amount !== a.amount_minor || tx.currency !== a.currency) {
    await db.from("appointments").update({ staff_notes: `Payment mismatch: paid ${tx.amount} ${tx.currency}, expected ${a.amount_minor} ${a.currency}. Check Paystack.` }).eq("id", a.id);
    return { ok: false, token: a.manage_token, reason: "amount mismatch" };
  }

  const now = Date.now();
  const paidAt = tx.paid_at ?? new Date(now).toISOString();
  const startMs = Date.parse(a.starts_at);
  const { data: confirmed, error } = await db
    .from("appointments")
    .update({
      status: "confirmed",
      paid_at: paidAt,
      payment_reference: tx.reference,
      hold_until: null,
      // A call booked at short notice skips reminders that would arrive straight after the confirmation.
      reminder_day_sent_at: startMs - now < 26 * HOUR ? new Date(now).toISOString() : null,
      reminder_hour_sent_at: startMs - now < 70 * 60_000 ? new Date(now).toISOString() : null,
    })
    .eq("id", a.id)
    .in("status", ["pending_payment", "expired"])
    .select(APPOINTMENT_COLUMNS)
    .maybeSingle();

  // 23P01: the hold had run out and someone else took the time. Keep the proof of payment, tell everyone, refund.
  if (error?.code === "23P01") {
    await db
      .from("appointments")
      .update({ paid_at: paidAt, payment_reference: tx.reference, staff_notes: "Paid after the hold ran out and the time was taken. Refund due." })
      .eq("id", a.id)
      .eq("status", "expired");
    const mail = await mailFor({ ...a, paid_at: paidAt }, title);
    after(() => emailLatePayment({ ...mail, amountMinor: tx.amount }));
    return { ok: false, token: a.manage_token, reason: "time taken" };
  }
  if (!confirmed) return { ok: true, token: a.manage_token };
  after(async () => emailAppointmentBooked(await mailFor(confirmed, title)));
  return { ok: true, token: a.manage_token };
}
