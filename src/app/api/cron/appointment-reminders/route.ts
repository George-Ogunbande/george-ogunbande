import { NextResponse, type NextRequest } from "next/server";
import { emailConfigured } from "@/lib/email/send";
import { APPOINTMENT_COLUMNS, mailFor, releaseExpiredHolds } from "@/lib/data/appointments";
import { emailAppointmentReminder } from "@/lib/email/appointments";
import { createAdminClient } from "@/lib/supabase/admin";

// Reminder emails for booked calls: one about a day before and one about an hour before. Called every 10 minutes by a
// scheduled job with "Authorization: Bearer <CRON_SECRET>" (see supabase/cron.sql). Each reminder is claimed with an
// update that only succeeds once, so two overlapping runs never send the same email twice.
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  await releaseExpiredHolds();
  // While delivery is off, reminders keep their place instead of being used up.
  if (!emailConfigured()) return NextResponse.json({ held: true });
  const db = createAdminClient();
  const now = Date.now();
  const sent = { day: 0, hour: 0 };
  const types = new Map<string, string>();

  for (const kind of ["day", "hour"] as const) {
    const column = kind === "day" ? "reminder_day_sent_at" : "reminder_hour_sent_at";
    const until = new Date(now + (kind === "day" ? 24 * 3_600_000 : 60 * 60_000)).toISOString();
    const { data: due } = await db.from("appointments").select("id").eq("status", "confirmed").is(column, null).gt("starts_at", new Date(now).toISOString()).lte("starts_at", until).limit(50);
    for (const { id } of due ?? []) {
      const { data: claimed } = await db
        .from("appointments")
        .update(kind === "day" ? { reminder_day_sent_at: new Date().toISOString() } : { reminder_hour_sent_at: new Date().toISOString() })
        .eq("id", id)
        .eq("status", "confirmed")
        .is(column, null)
        .select(APPOINTMENT_COLUMNS)
        .maybeSingle();
      if (!claimed) continue;
      if (!types.has(claimed.session_type_id)) {
        const { data: type } = await db.from("session_types").select("title").eq("id", claimed.session_type_id).maybeSingle();
        types.set(claimed.session_type_id, type?.title ?? "Call");
      }
      const result = await emailAppointmentReminder(await mailFor(claimed, types.get(claimed.session_type_id) ?? "Call"), kind);
      if (result.ok) {
        sent[kind]++;
        continue;
      }
      // The email didn't go out. Hand the reminder back so the next run tries again, but give up after three failures.
      const { count: failures } = await db.from("email_log").select("id", { count: "exact", head: true }).eq("kind", `appointment_reminder_${kind}`).eq("ref", id).eq("status", "failed");
      if ((failures ?? 0) < 3) await db.from("appointments").update(kind === "day" ? { reminder_day_sent_at: null } : { reminder_hour_sent_at: null }).eq("id", id);
    }
  }
  return NextResponse.json(sent);
}
