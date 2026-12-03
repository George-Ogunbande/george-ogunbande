// Time-slot maths for booking calls. Pure functions (no database), so the same rules run when slots are listed and
// again when one is booked. Weekly hours are minutes after midnight in the owner's time zone; every instant is UTC.

export type Rule = { weekday: number; start_minute: number; end_minute: number };
export type Span = { starts_at: string; ends_at: string };
export type Settings = {
  timezone: string;
  min_notice_hours: number;
  max_days_ahead: number;
  slot_step_minutes: number;
  cancel_window_hours: number;
};

export const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"] as const;
export const DEFAULT_TIMEZONE = "Africa/Lagos";

export function isTimeZone(tz: unknown): tz is string {
  if (typeof tz !== "string" || !tz || tz.length > 64) return false;
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

const MIN = 60_000;
const DAY = 86_400_000;

// How far ahead of UTC the zone is at this instant, in milliseconds.
function offsetAt(ms: number, tz: string) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: tz,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
    second: "numeric",
  }).formatToParts(new Date(ms));
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return asUtc - Math.floor(ms / 1000) * 1000;
}

// The UTC instant for a wall-clock time (year, month 1-12, day, minutes after midnight) in a zone.
export function zonedToUtc(y: number, m: number, d: number, minute: number, tz: string) {
  const guess = Date.UTC(y, m - 1, d, 0, minute);
  let utc = guess - offsetAt(guess, tz);
  const again = offsetAt(utc, tz);
  if (again !== guess - utc) utc = guess - again;
  return utc;
}

// The calendar date and weekday of an instant, as seen in a zone.
export function localDate(ms: number, tz: string) {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: tz, year: "numeric", month: "numeric", day: "numeric", weekday: "short" }).formatToParts(new Date(ms));
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  const weekday = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(get("weekday"));
  return { y: Number(get("year")), m: Number(get("month")), d: Number(get("day")), weekday };
}

export const dateKey = (y: number, m: number, d: number) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

export function parseDateKey(key: string) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(key);
  if (!match) return null;
  const [y, m, d] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const check = new Date(Date.UTC(y, m - 1, d));
  return check.getUTCFullYear() === y && check.getUTCMonth() === m - 1 && check.getUTCDate() === d ? { y, m, d } : null;
}

type Input = {
  durationMinutes: number;
  bufferMinutes: number;
  rules: Rule[];
  timeOff: Span[];
  booked: Span[];
  settings: Settings;
  // First calendar day to list (YYYY-MM-DD in the owner's zone) and how many days.
  fromDay: string;
  days: number;
  now?: number;
};

// Every start time (ISO, UTC) that can be booked in the range.
export function generateSlots(input: Input): string[] {
  const { durationMinutes, bufferMinutes, rules, timeOff, booked, settings } = input;
  const now = input.now ?? Date.now();
  const tz = settings.timezone;
  const from = parseDateKey(input.fromDay);
  if (!from) return [];

  const earliest = now + settings.min_notice_hours * 60 * MIN;
  const latest = now + settings.max_days_ahead * DAY;
  const off = timeOff.map((s) => [Date.parse(s.starts_at), Date.parse(s.ends_at)] as const);
  const taken = booked.map((s) => [Date.parse(s.starts_at) - bufferMinutes * MIN, Date.parse(s.ends_at) + bufferMinutes * MIN] as const);
  const step = settings.slot_step_minutes;
  const out: string[] = [];

  for (let i = 0; i < Math.min(Math.max(input.days, 0), 62); i++) {
    // Walk calendar days (noon UTC avoids any edge at midnight), then read the weekday in the owner's zone.
    const noon = Date.UTC(from.y, from.m - 1, from.d + i, 12);
    const day = new Date(noon);
    const y = day.getUTCFullYear();
    const m = day.getUTCMonth() + 1;
    const d = day.getUTCDate();
    const weekday = day.getUTCDay();
    for (const rule of rules) {
      if (rule.weekday !== weekday) continue;
      for (let start = rule.start_minute; start + durationMinutes <= rule.end_minute; start += step) {
        const startMs = zonedToUtc(y, m, d, start, tz);
        const endMs = startMs + durationMinutes * MIN;
        if (startMs < earliest || startMs > latest) continue;
        if (off.some(([a, b]) => startMs < b && endMs > a)) continue;
        if (taken.some(([a, b]) => startMs < b && endMs > a)) continue;
        out.push(new Date(startMs).toISOString());
      }
    }
  }
  return [...new Set(out)].sort();
}

// "Tuesday 14 January, 10:30" in a zone.
export function formatWhen(iso: string, tz: string, opts: { withZone?: boolean } = {}) {
  const date = new Date(iso);
  const day = new Intl.DateTimeFormat("en-GB", { timeZone: tz, weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(date);
  const time = new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", hour12: false }).format(date);
  return `${day}, ${time}${opts.withZone ? ` (${tz.replace(/_/g, " ")})` : ""}`;
}

export const minutesLabel = (m: number) => (m % 60 === 0 ? `${m / 60} hour${m === 60 ? "" : "s"}` : m > 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} minutes`);

// "09:30" <-> minutes after midnight, for the availability form.
export const toHHMM = (minute: number) => `${String(Math.floor(minute / 60)).padStart(2, "0")}:${String(minute % 60).padStart(2, "0")}`;
export function fromHHMM(value: string) {
  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
}

// A calendar file for "Add to calendar".
export function icsFile(a: { id: string; title: string; startsAt: string; endsAt: string; description: string; url?: string | null }) {
  const stamp = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const esc = (s: string) => s.replace(/\\/g, "\\\\").replace(/\n/g, "\\n").replace(/,/g, "\\,").replace(/;/g, "\\;");
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Booking//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${a.id}@booking`,
    `DTSTAMP:${stamp(new Date().toISOString())}`,
    `DTSTART:${stamp(a.startsAt)}`,
    `DTEND:${stamp(a.endsAt)}`,
    `SUMMARY:${esc(a.title)}`,
    `DESCRIPTION:${esc(a.description)}`,
    ...(a.url ? [`LOCATION:${esc(a.url)}`, `URL:${a.url}`] : []),
    "END:VEVENT",
    "END:VCALENDAR",
    "",
  ].join("\r\n");
}
