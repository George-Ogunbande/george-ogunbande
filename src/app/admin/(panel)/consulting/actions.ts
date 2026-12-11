"use server";
import { refresh } from "next/cache";
import { after } from "next/server";
import { audit, requireAdmin } from "@/lib/admin";
import { cancelConfirmed, mailFor } from "@/lib/data/appointments";
import { emailAppointmentCancelled } from "@/lib/email/appointments";
import { isUuid, text } from "@/lib/validate";
import type { FormState } from "@/lib/form-state";

const OUTCOMES = ["completed", "no_show"] as const;

// Mark a call as held or missed, and keep private notes about it. Only confirmed, completed or missed calls can change here.
export async function updateAppointment(_prev: FormState, fd: FormData): Promise<FormState> {
  const { admin, db } = await requireAdmin("bookings");
  const id = text(fd.get("id"), 40);
  if (!isUuid(id)) return { error: "That booking could not be found." };
  const notes = text(fd.get("staff_notes"), 2000);
  const wanted = String(fd.get("status") ?? "");
  const outcome = OUTCOMES.find((o) => o === wanted);

  const { data: current } = await db.from("appointments").select("status").eq("id", id).maybeSingle();
  if (!current) return { error: "That booking no longer exists." };
  if (current.status === "cancelled") return { error: "A cancelled booking can't be changed." };

  const patch: { staff_notes: string | null; status?: string } = { staff_notes: notes || null };
  if (outcome) patch.status = outcome;
  else if (wanted === "confirmed") patch.status = "confirmed";
  const { error } = await db.from("appointments").update(patch).eq("id", id);
  // Setting an old call back to confirmed can clash with a newer booking for the same time.
  if (error?.code === "23P01") return { error: "Another call is already booked for that time, so this one can't be set back to confirmed." };
  if (error) return { error: "Couldn't save. Please try again." };
  await audit(admin.id, "appointment.update", { type: "appointment", id }, { status: patch.status ?? current.status });
  refresh();
  return { ok: "Saved." };
}

// After refunding a paid call in Paystack, mark it here so it stops showing as "refund due".
export async function markRefunded(fd: FormData) {
  const { admin, db } = await requireAdmin("bookings");
  const id = text(fd.get("id"), 40);
  if (!isUuid(id)) return;
  const { data } = await db.from("appointments").update({ refunded_at: new Date().toISOString() }).eq("id", id).not("paid_at", "is", null).is("refunded_at", null).in("status", ["cancelled", "expired"]).select("id");
  if (!data?.length) return;
  await audit(admin.id, "appointment.refunded", { type: "appointment", id });
  refresh();
}

// Cancel a call on the host's side. The slot is freed and the booker is emailed.
export async function cancelAppointment(fd: FormData) {
  const { admin } = await requireAdmin("bookings");
  const id = text(fd.get("id"), 40);
  if (!isUuid(id)) return;
  const done = await cancelConfirmed(id, "staff");
  if (!done) return;
  await audit(admin.id, "appointment.cancel", { type: "appointment", id });
  after(async () => emailAppointmentCancelled(await mailFor(done.appointment, done.title), "staff"));
  refresh();
}
