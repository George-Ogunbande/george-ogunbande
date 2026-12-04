"use server";
import { refresh } from "next/cache";
import { audit, requireAdmin } from "@/lib/admin";
import { DEFAULT_TIMEZONE, WEEKDAYS, fromHHMM, isTimeZone, parseDateKey, zonedToUtc } from "@/lib/scheduling";
import { getSchedulingSettings } from "@/lib/data/scheduling";
import { isUuid, text, wholeNumber } from "@/lib/validate";
import type { FormState } from "@/lib/form-state";

// One row per weekday: a tick, an opening time and a closing time. Replaces the whole week.
export async function saveWeeklyHours(_prev: FormState, fd: FormData): Promise<FormState> {
  const { admin, db } = await requireAdmin("scheduling");
  const rows: { weekday: number; start_minute: number; end_minute: number }[] = [];
  for (let day = 0; day <= 6; day++) {
    if (!fd.get(`on_${day}`)) continue;
    const start = fromHHMM(text(fd.get(`start_${day}`), 5));
    const end = fromHHMM(text(fd.get(`end_${day}`), 5));
    const name = WEEKDAYS[day];
    if (start === null || end === null) return { error: `Enter the opening and closing time for ${name}.` };
    if (end <= start) return { error: `On ${name}, closing has to be after opening.` };
    rows.push({ weekday: day, start_minute: start, end_minute: end });
  }

  const { data: old } = await db.from("availability_rules").select("weekday, start_minute, end_minute");
  const { error: delError } = await db.from("availability_rules").delete().gte("weekday", 0);
  if (delError) return { error: "Couldn't save the hours." };
  if (rows.length) {
    const { error } = await db.from("availability_rules").insert(rows);
    if (error) {
      if (old?.length) await db.from("availability_rules").insert(old);
      return { error: "Couldn't save the hours. Your old hours were kept." };
    }
  }
  await audit(admin.id, "availability.set_week", undefined, { days: rows.length });
  refresh();
  return { ok: rows.length ? "Weekly hours saved." : "Saved. You have no open days, so nobody can book." };
}

// A date and time typed in the form ("2026-01-14T09:00") is read in the owner's time zone.
function inZone(value: string, tz: string) {
  const m = /^(\d{4}-\d{2}-\d{2})T([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
  const day = m ? parseDateKey(m[1]) : null;
  return m && day ? zonedToUtc(day.y, day.m, day.d, Number(m[2]) * 60 + Number(m[3]), tz) : null;
}

export async function addTimeOff(_prev: FormState, fd: FormData): Promise<FormState> {
  const { admin, db } = await requireAdmin("scheduling");
  const { timezone } = await getSchedulingSettings();
  const from = inZone(text(fd.get("from"), 20), timezone);
  const to = inZone(text(fd.get("to"), 20), timezone);
  if (from === null || to === null) return { error: "Enter when the time off starts and ends." };
  if (to <= from) return { error: "The time off has to end after it starts." };
  if (to - from > 366 * 86_400_000) return { error: "That is longer than a year." };
  const { error } = await db.from("availability_exceptions").insert({ starts_at: new Date(from).toISOString(), ends_at: new Date(to).toISOString(), reason: text(fd.get("reason"), 200) || null });
  if (error) return { error: "Couldn't save the time off." };
  await audit(admin.id, "availability.time_off", undefined, { from, to });
  refresh();
  return { ok: "Time off added. New bookings won't be offered in that window." };
}

export async function deleteTimeOff(fd: FormData) {
  const { admin, db } = await requireAdmin("scheduling");
  const id = text(fd.get("id"), 40);
  if (!isUuid(id)) return;
  await db.from("availability_exceptions").delete().eq("id", id);
  await audit(admin.id, "availability.time_off_remove", { type: "availability_exception", id });
  refresh();
}

export async function saveSchedulingSettings(_prev: FormState, fd: FormData): Promise<FormState> {
  const { admin, db } = await requireAdmin("scheduling");
  const timezone = text(fd.get("timezone"), 64) || DEFAULT_TIMEZONE;
  const notice = wholeNumber(fd.get("min_notice_hours"), 0, 336);
  const ahead = wholeNumber(fd.get("max_days_ahead"), 1, 60);
  const step = wholeNumber(fd.get("slot_step_minutes"), 10, 60);
  const cancel = wholeNumber(fd.get("cancel_window_hours"), 0, 168);
  if (!isTimeZone(timezone)) return { error: "That time zone isn't recognised. Use a name like Africa/Lagos or Europe/London." };
  if (notice === null) return { error: "Minimum notice is a whole number of hours, up to 336." };
  if (ahead === null) return { error: "Booking window is a whole number of days, from 1 to 60." };
  if (step === null || ![10, 15, 20, 30, 60].includes(step)) return { error: "Pick how often a time slot starts." };
  if (cancel === null) return { error: "The cancellation window is a whole number of hours, up to 168." };
  const { error } = await db
    .from("scheduling_settings")
    .update({ timezone, min_notice_hours: notice, max_days_ahead: ahead, slot_step_minutes: step, cancel_window_hours: cancel })
    .eq("id", true);
  if (error) return { error: "Couldn't save the settings." };
  await audit(admin.id, "availability.settings", undefined, { timezone, notice, ahead, step, cancel });
  refresh();
  return { ok: "Settings saved." };
}
