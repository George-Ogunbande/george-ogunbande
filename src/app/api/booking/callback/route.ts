import { createHmac, timingSafeEqual } from "node:crypto";
import { after, NextResponse, type NextRequest } from "next/server";
import { dispatchOutbox } from "@/lib/brevo/outbox";
import { saveBooking, type BookingType } from "@/lib/client-engine/bookings";
import { createAdminClient } from "@/lib/supabase/admin";

// Booking events from the booking provider. Off until BOOKING_CALLBACK_SECRET is set.
//   Headers  X-Booking-Timestamp: unix seconds    X-Booking-Signature: hex HMAC-SHA256 of "<timestamp>.<body>"
//   Body     { id, type, booking: { id, revision, starts_at, email, application_id? } }
//   type     booking.confirmed | booking.rescheduled | booking.cancelled | booking.attended | booking.no_show
// `id` is unique per event and `revision` goes up with every change of time, so repeats and late arrivals are ignored.
const TYPES: Record<string, BookingType> = {
  "booking.confirmed": "confirmed", "booking.rescheduled": "rescheduled", "booking.cancelled": "cancelled", "booking.attended": "attended", "booking.no_show": "no_show",
};
const bad = (error: string, status = 400) => NextResponse.json({ error }, { status });

export async function POST(request: NextRequest) {
  const secret = process.env.BOOKING_CALLBACK_SECRET;
  if (!secret) return bad("Not set up", 503);
  const raw = await request.text();
  if (raw.length > 10_000) return bad("Too large", 413);
  const ts = request.headers.get("x-booking-timestamp") ?? "";
  const given = Buffer.from(request.headers.get("x-booking-signature") ?? "", "hex");
  const want = createHmac("sha256", secret).update(`${ts}.${raw}`).digest();
  if (given.length !== want.length || !timingSafeEqual(given, want) || !(Math.abs(Date.now() / 1000 - Number(ts)) < 300)) return bad("Unauthorized", 401);

  let v: { id?: unknown; type?: unknown; booking?: Record<string, unknown> };
  try {
    v = JSON.parse(raw);
  } catch {
    return bad("Invalid JSON");
  }
  const type = TYPES[String(v?.type)];
  const b = v?.booking ?? {};
  const id = typeof b.id === "string" ? b.id.trim() : "";
  const eventId = typeof v?.id === "string" ? v.id.trim() : "";
  const email = typeof b.email === "string" ? b.email.trim().toLowerCase() : "";
  const startsAt = typeof b.starts_at === "string" && /(Z|[+-]\d\d:?\d\d)$/.test(b.starts_at) ? Date.parse(b.starts_at) : NaN;
  if (!type || !/^[\w.-]{1,100}$/.test(id) || !/^[\w.:-]{1,200}$/.test(eventId) || !Number.isInteger(b.revision) || (b.revision as number) < 1 || !Number.isFinite(startsAt) || !email) return bad("Missing or invalid fields");

  // Only sessions that belong to a saved Breakthrough application count, whoever the provider says booked them.
  const db = createAdminClient();
  const { data: known } = await db.from("ce_bookings").select("application, email").eq("id", id).maybeSingle();
  let owner = known;
  if (!owner) {
    const app = typeof b.application_id === "string" && /^[0-9a-f-]{36}$/i.test(b.application_id) ? b.application_id : null;
    let q = db.from("ce_requests").select("id, email").eq("kind", "apply-free").eq("email", email);
    if (app) q = q.eq("id", app);
    const { data } = await q.order("received", { ascending: false }).limit(1).maybeSingle();
    owner = data?.email ? { application: data.id, email: data.email } : null;
  }
  if (!owner) return bad("No matching application", 422);

  const outcome = await saveBooking({ type, eventId: `callback:${eventId}`, booking: id, revision: b.revision as number, application: owner.application, email: owner.email, startsAt, provider: "callback" });
  if (outcome === "error") return bad("Try again", 500);
  if (outcome === "unknown") return bad("Unknown booking", 409);
  after(() => dispatchOutbox());
  return NextResponse.json({ ok: true, outcome });
}
