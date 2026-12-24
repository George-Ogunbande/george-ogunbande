import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Json } from "@/lib/database.types";
import { plan, type Row } from "@/lib/brevo/routing";

// Breakthrough Session bookings, from the site's own times, from staff, or from the booking provider's callback. Each
// event is saved once with the Brevo work it causes. A time change raises the revision, which retires the timed emails
// for the old time.
export type BookingType = "confirmed" | "rescheduled" | "cancelled" | "attended" | "no_show";
export type BookingEvent = {
  type: BookingType;
  // Unique per event, so receiving it twice changes nothing.
  eventId: string;
  booking: string;
  revision: number;
  application: string;
  email: string;
  startsAt: number;
  provider: "site" | "staff" | "callback";
  slot?: number;
};
// applied: saved. repeat: seen before. stale: older than what we have. taken: someone else has that time.
export type BookingOutcome = "applied" | "repeat" | "stale" | "taken" | "unknown" | "error";

export async function saveBooking(e: BookingEvent): Promise<BookingOutcome> {
  const db = createAdminClient();
  const email = e.email.toLowerCase();
  let outbox: Row[] = [];
  const now = Date.now();
  if (e.type === "confirmed") outbox = plan.bookingConfirmed(e.booking, e.revision, e.startsAt, now);
  else if (e.type === "rescheduled") outbox = plan.bookingRescheduled(e.booking, e.revision, e.startsAt, now);
  else if (e.type === "cancelled") outbox = plan.bookingCancelled(e.booking, e.revision);
  else if (e.type === "no_show") outbox = plan.noShow(e.booking);
  else {
    const { data } = await db.from("ce_consents").select("id").eq("email", email).eq("scope", "breakthrough_followup").is("revoked_at", null).limit(1);
    outbox = plan.attended(e.booking, { followup: !!data?.length });
  }
  const { data, error } = await db.rpc("ce_booking", {
    p: {
      event_id: e.eventId, type: e.type, booking: e.booking, revision: e.revision, application: e.application, email,
      starts_at: new Date(e.startsAt).toISOString(), provider: e.provider, ...(e.slot ? { slot: e.slot } : {}), outbox,
    } as unknown as Json,
  });
  return error ? "error" : (data as BookingOutcome);
}
