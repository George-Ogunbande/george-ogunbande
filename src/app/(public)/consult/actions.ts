"use server";
import { after } from "next/server";
import { redirect } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { sessionUser } from "@/lib/supabase/session";
import { emailAppointmentBooked, emailAppointmentCancelled } from "@/lib/email/appointments";
import { APPOINTMENT_COLUMNS, HOLD_MINUTES, TOKEN, cancelConfirmed, getAppointmentByToken, mailFor, releaseExpiredHolds } from "@/lib/data/appointments";
import { paymentUrlFor } from "@/lib/data/appointment-payments";
import { paymentsReady } from "@/lib/payments";
import { getSchedulingSettings, getSessionType, slotsFor } from "@/lib/data/scheduling";
import { dateKey, isTimeZone, localDate } from "@/lib/scheduling";
import { isUuid, text } from "@/lib/validate";
import type { FormState } from "@/lib/form-state";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const HOUR = 3_600_000;

export type SlotResult = { slots: string[]; timezone: string } | { error: string };

// Open times for one session type, from a day (YYYY-MM-DD in the owner's time zone) for a number of days.
export async function loadSlots(typeId: string, fromDay: string, days: number): Promise<SlotResult> {
  if (!isUuid(typeId) || typeof fromDay !== "string" || typeof days !== "number") return { error: "That session isn't available." };
  const type = await getSessionType(typeId);
  if (!type?.active) return { error: "That session isn't available." };
  return slotsFor(type, fromDay, days);
}

export async function bookAppointment(_prev: FormState, fd: FormData): Promise<FormState> {
  // Bots fill the hidden field; pretend it worked.
  if (String(fd.get("website") ?? "")) return { ok: "Booked." };

  const typeId = text(fd.get("type_id"), 40);
  const start = text(fd.get("start"), 40);
  const name = text(fd.get("name"), 100);
  const email = text(fd.get("email"), 200).toLowerCase();
  const phone = text(fd.get("phone"), 40);
  const notes = text(fd.get("notes"), 2000);
  const tzRaw = text(fd.get("tz"), 64);
  const visitorTz = isTimeZone(tzRaw) ? tzRaw : null;

  if (!isUuid(typeId)) return { error: "Pick a session first." };
  const startMs = Date.parse(start);
  if (!Number.isFinite(startMs) || new Date(startMs).toISOString() !== start) return { error: "Pick a time first." };
  if (name.length < 2) return { error: "Please tell us your name." };
  if (!EMAIL.test(email)) return { error: "Please enter a valid email address so we can send the confirmation." };

  const type = await getSessionType(typeId);
  if (!type?.active) return { error: "That session isn't available any more." };
  const paid = type.price_minor > 0;
  if (paid && !paymentsReady()) return { error: "Online payment isn't available right now. Please try again later." };

  const db = createAdminClient();
  // Holds that ran out stop blocking their time, here and in the database.
  await releaseExpiredHolds();
  const [{ count: recent }, { count: lastHour }, { count: upcoming }, { count: holds }] = await Promise.all([
    db.from("appointments").select("id", { count: "exact", head: true }).eq("email", email).gte("created_at", new Date(Date.now() - 2 * 60_000).toISOString()),
    db.from("appointments").select("id", { count: "exact", head: true }).gte("created_at", new Date(Date.now() - HOUR).toISOString()),
    db.from("appointments").select("id", { count: "exact", head: true }).eq("email", email).eq("status", "confirmed").gt("starts_at", new Date().toISOString()),
    db.from("appointments").select("id", { count: "exact", head: true }).eq("email", email).eq("status", "pending_payment").gt("hold_until", new Date().toISOString()),
  ]);
  if ((recent ?? 0) > 0) return { error: "You just booked a call. Please wait a couple of minutes before booking another." };
  if ((lastHour ?? 0) >= 40) return { error: "We're getting a lot of bookings right now. Please try again in a little while." };
  if ((holds ?? 0) >= 2) return { error: `You have bookings waiting for payment. Finish paying for them, or wait ${HOLD_MINUTES} minutes before booking another.` };
  if ((upcoming ?? 0) >= 3) return { error: "You already have three upcoming calls booked. Please cancel one before booking another." };

  // The time must still be one of the open slots for that day. This is the same check that listed it.
  const settings = await getSchedulingSettings();
  const day = localDate(startMs, settings.timezone);
  const { slots } = await slotsFor(type, dateKey(day.y, day.m, day.d), 1);
  if (!slots.includes(start)) return { error: "That time isn't available any more. Please pick another." };

  const viewer = await sessionUser(await createClient());
  const now = Date.now();
  const { data, error } = await db
    .from("appointments")
    .insert({
      session_type_id: type.id,
      user_id: viewer && viewer.email?.toLowerCase() === email ? viewer.id : null,
      name,
      email,
      phone: phone || null,
      notes: notes || null,
      starts_at: start,
      ends_at: new Date(startMs + type.duration_minutes * 60_000).toISOString(),
      meeting_link: type.meeting_link,
      visitor_timezone: visitorTz,
      // A paid call holds its time until it is paid for; a free one is confirmed straight away.
      status: paid ? "pending_payment" : "confirmed",
      amount_minor: paid ? type.price_minor : 0,
      currency: type.currency,
      hold_until: paid ? new Date(now + HOLD_MINUTES * 60_000).toISOString() : null,
      // A call booked at short notice skips the reminders that would arrive straight after the confirmation.
      reminder_day_sent_at: !paid && startMs - now < 26 * HOUR ? new Date(now).toISOString() : null,
      reminder_hour_sent_at: !paid && startMs - now < 70 * 60_000 ? new Date(now).toISOString() : null,
    })
    .select(APPOINTMENT_COLUMNS)
    .single();
  // 23P01: someone else took the slot between the check and the insert.
  if (error?.code === "23P01") return { error: "That time was just taken. Please pick another." };
  if (error || !data) return { error: "We couldn't book that right now. Please try again." };

  if (paid) {
    const url = await paymentUrlFor(data, type.title);
    if (!url) {
      await db.from("appointments").update({ status: "expired" }).eq("id", data.id).eq("status", "pending_payment");
      return { error: "We couldn't open the payment page. Please try again." };
    }
    redirect(url);
  }

  after(async () => emailAppointmentBooked(await mailFor(data, type.title)));
  // Bookings made from the leak audit page land on its own confirmation and count in the funnel numbers.
  if (fd.get("after") === "leak-audit") {
    after(async () => {
      await createAdminClient().from("funnel_events").insert({ event: "leak_audit_booked", props: {} });
    });
    redirect(`/leak-audit/booked/${data.manage_token}`);
  }
  redirect(`/consult/manage/${data.manage_token}?new=1`);
}

// Back to Stripe for a booking that is still waiting for payment, from its private link.
export async function payForBooking(_prev: FormState, fd: FormData): Promise<FormState> {
  const token = text(fd.get("token"), 128);
  if (!TOKEN.test(token)) return { error: "That booking could not be found." };
  await releaseExpiredHolds();
  const a = await getAppointmentByToken(token);
  if (!a) return { error: "That booking could not be found." };
  if (a.status !== "pending_payment") return { error: "This booking is no longer waiting for payment." };
  const url = await paymentUrlFor(a, a.title);
  if (!url) return { error: "We couldn't open the payment page. Please try again." };
  redirect(url);
}

// Cancel from the private link in the email. Allowed until the cancellation window before the call.
export async function cancelByToken(_prev: FormState, fd: FormData): Promise<FormState> {
  const token = text(fd.get("token"), 128);
  if (!TOKEN.test(token)) return { error: "That booking could not be found." };
  const appointment = await getAppointmentByToken(token);
  if (!appointment) return { error: "That booking could not be found." };
  // A booking still waiting for payment can simply be dropped, which frees its time.
  if (appointment.status === "pending_payment") {
    await createAdminClient().from("appointments").update({ status: "cancelled", cancelled_at: new Date().toISOString(), cancelled_by: "visitor" }).eq("id", appointment.id).eq("status", "pending_payment");
    redirect(`/consult/manage/${token}?cancelled=1`);
  }
  if (appointment.status !== "confirmed") return { error: "This booking is already cancelled or finished." };

  const settings = await getSchedulingSettings();
  if (Date.parse(appointment.starts_at) - Date.now() < settings.cancel_window_hours * HOUR)
    return { error: `Calls can be cancelled online up to ${settings.cancel_window_hours} hours before they start. Please reply to your confirmation email instead.` };

  const done = await cancelConfirmed(appointment.id, "visitor");
  if (!done) return { error: "This booking is already cancelled or finished." };
  after(async () => emailAppointmentCancelled(await mailFor(done.appointment, done.title), "visitor"));
  redirect(`/consult/manage/${token}?cancelled=1`);
}
