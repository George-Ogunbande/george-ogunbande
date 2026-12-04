import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { DEFAULT_TIMEZONE, dateKey, generateSlots, localDate, parseDateKey, zonedToUtc, type Settings } from "@/lib/scheduling";

export type SessionType = {
  id: string;
  title: string;
  description: string | null;
  duration_minutes: number;
  buffer_minutes: number;
  price_minor: number;
  currency: string;
  meeting_link: string | null;
  location_note: string | null;
  active: boolean;
  position: number;
};

const TYPE_COLUMNS = "id, title, description, duration_minutes, buffer_minutes, price_minor, currency, meeting_link, location_note, active, position";

const FALLBACK: Settings = { timezone: DEFAULT_TIMEZONE, min_notice_hours: 12, max_days_ahead: 60, slot_step_minutes: 30, cancel_window_hours: 12 };

export async function getSchedulingSettings(): Promise<Settings> {
  const { data } = await createAdminClient().from("scheduling_settings").select("timezone, min_notice_hours, max_days_ahead, slot_step_minutes, cancel_window_hours").eq("id", true).maybeSingle();
  return data ?? FALLBACK;
}

export async function getSessionTypes(onlyActive = true): Promise<SessionType[]> {
  let q = createAdminClient().from("session_types").select(TYPE_COLUMNS).order("position").order("created_at");
  if (onlyActive) q = q.eq("active", true);
  const { data } = await q;
  return data ?? [];
}

export async function getSessionType(id: string): Promise<SessionType | null> {
  const { data } = await createAdminClient().from("session_types").select(TYPE_COLUMNS).eq("id", id).maybeSingle();
  return data;
}

// Bookable start times for a session type, starting at `fromDay` (YYYY-MM-DD in the owner's zone) for up to `days` days.
export async function slotsFor(type: SessionType, fromDay: string, days: number): Promise<{ slots: string[]; timezone: string }> {
  const settings = await getSchedulingSettings();
  const tz = settings.timezone;
  const asked = parseDateKey(fromDay);
  if (!asked) return { slots: [], timezone: tz };

  // Never look at days that have already passed (in the owner's zone).
  const today = localDate(Date.now(), tz);
  const todayKey = dateKey(today.y, today.m, today.d);
  const start = fromDay < todayKey ? todayKey : fromDay;
  const from = parseDateKey(start);
  if (!from) return { slots: [], timezone: tz };
  const count = Math.min(Math.max(Math.floor(days), 1), 62);

  const windowStart = new Date(zonedToUtc(from.y, from.m, from.d, 0, tz) - 86_400_000).toISOString();
  const windowEnd = new Date(zonedToUtc(from.y, from.m, from.d + count, 0, tz) + 86_400_000).toISOString();
  const db = createAdminClient();
  const [{ data: rules }, { data: timeOff }, { data: booked }] = await Promise.all([
    db.from("availability_rules").select("weekday, start_minute, end_minute"),
    db.from("availability_exceptions").select("starts_at, ends_at").lt("starts_at", windowEnd).gt("ends_at", windowStart),
    // Confirmed calls, and paid bookings still inside their hold, take the time.
    db.from("appointments").select("starts_at, ends_at").or(`status.eq.confirmed,and(status.eq.pending_payment,hold_until.gt.${new Date().toISOString()})`).lt("starts_at", windowEnd).gt("ends_at", windowStart),
  ]);

  return {
    timezone: tz,
    slots: generateSlots({
      durationMinutes: type.duration_minutes,
      bufferMinutes: type.buffer_minutes,
      rules: rules ?? [],
      timeOff: timeOff ?? [],
      booked: booked ?? [],
      settings,
      fromDay: start,
      days: count,
    }),
  };
}
