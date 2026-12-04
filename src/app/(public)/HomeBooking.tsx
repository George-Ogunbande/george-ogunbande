import { Suspense } from "react";
import { connection } from "next/server";
import { getSchedulingSettings, getSessionTypes } from "@/lib/data/scheduling";
import { dateKey, localDate } from "@/lib/scheduling";
import { formatPrice } from "@/lib/format";
import { SlotPicker } from "./consult/SlotPicker";

// The Calendly-style booking on the home page. Hidden until a session type is switched on in Admin > Consulting.
export function HomeBooking() {
  return (
    <Suspense fallback={<div className="et-skel gx-bc-skel" aria-hidden />}>
      <Picker />
    </Suspense>
  );
}

async function Picker() {
  await connection();
  const [types, settings] = await Promise.all([getSessionTypes(), getSchedulingSettings()]);
  if (!types.length) return null;
  const today = localDate(Date.now(), settings.timezone);
  return (
    <div className="gx-bc" id="book-call">
      <div className="gx-bc-head">
        <p className="gx-eyebrow">02 / Book a call</p>
        <h3>Pick a time that suits you</h3>
        <p>Choose a session, see the open times in your own time zone and get a confirmation straight away.</p>
      </div>
      <SlotPicker
        types={types.map((t) => ({ id: t.id, title: t.title, description: t.description, minutes: t.duration_minutes, note: t.location_note, price: t.price_minor > 0 ? formatPrice(t.price_minor, t.currency) : null }))}
        ownerTimezone={settings.timezone}
        todayKey={dateKey(today.y, today.m, today.d)}
        days={Math.min(settings.max_days_ahead, 62)}
      />
    </div>
  );
}
