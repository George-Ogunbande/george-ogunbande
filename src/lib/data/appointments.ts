import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import type { AppointmentMail } from "@/lib/email/appointments";
import { getSchedulingSettings } from "@/lib/data/scheduling";

export type AppointmentRow = {
  id: string;
  session_type_id: string;
  user_id: string | null;
  name: string;
  email: string;
  phone: string | null;
  notes: string | null;
  starts_at: string;
  ends_at: string;
  status: string;
  meeting_link: string | null;
  visitor_timezone: string | null;
  manage_token: string;
  reminder_day_sent_at: string | null;
  reminder_hour_sent_at: string | null;
  cancelled_at: string | null;
  cancelled_by: string | null;
  staff_notes: string | null;
  created_at: string;
  payment_reference: string | null;
  amount_minor: number;
  currency: string;
  paid_at: string | null;
  hold_until: string | null;
  refunded_at: string | null;
};

export const APPOINTMENT_COLUMNS =
  "id, session_type_id, user_id, name, email, phone, notes, starts_at, ends_at, status, meeting_link, visitor_timezone, manage_token, reminder_day_sent_at, reminder_hour_sent_at, cancelled_at, cancelled_by, staff_notes, created_at, payment_reference, amount_minor, currency, paid_at, hold_until, refunded_at";

export const TOKEN = /^[0-9a-f]{32,128}$/;

export async function getAppointmentByToken(token: string): Promise<(AppointmentRow & { title: string }) | null> {
  if (!TOKEN.test(token)) return null;
  const db = createAdminClient();
  const { data } = await db.from("appointments").select(APPOINTMENT_COLUMNS).eq("manage_token", token).maybeSingle();
  if (!data) return null;
  const { data: type } = await db.from("session_types").select("title").eq("id", data.session_type_id).maybeSingle();
  return { ...data, title: type?.title ?? "Call" };
}

// What the email templates need, from a stored appointment.
export async function mailFor(a: AppointmentRow, title: string): Promise<AppointmentMail> {
  const settings = await getSchedulingSettings();
  return {
    id: a.id,
    name: a.name,
    email: a.email,
    startsAt: a.starts_at,
    endsAt: a.ends_at,
    meetingLink: a.meeting_link,
    manageToken: a.manage_token,
    visitorTimezone: a.visitor_timezone,
    notes: a.notes,
    amountMinor: a.paid_at ? a.amount_minor : 0,
    currency: a.currency,
    title,
    ownerTimezone: settings.timezone,
  };
}

// Cancels a confirmed appointment (frees its slot) and returns it, or null if it wasn't confirmed any more.
// The status check in the update means two cancels at once only succeed once.
export async function cancelConfirmed(id: string, by: "visitor" | "staff") {
  const db = createAdminClient();
  const { data } = await db
    .from("appointments")
    .update({ status: "cancelled", cancelled_at: new Date().toISOString(), cancelled_by: by })
    .eq("id", id)
    .eq("status", "confirmed")
    .select(APPOINTMENT_COLUMNS)
    .maybeSingle();
  if (!data) return null;
  const { data: type } = await db.from("session_types").select("title").eq("id", data.session_type_id).maybeSingle();
  return { appointment: data, title: type?.title ?? "Call" };
}

// A paid booking holds its time for a while. Holds that ran out stop blocking the time.
export const HOLD_MINUTES = 20;
export async function releaseExpiredHolds() {
  await createAdminClient().from("appointments").update({ status: "expired" }).eq("status", "pending_payment").lt("hold_until", new Date().toISOString());
}
