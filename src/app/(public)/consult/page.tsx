import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { getBrand } from "@/lib/brand";
import { getSchedulingSettings, getSessionTypes } from "@/lib/data/scheduling";
import { dateKey, localDate } from "@/lib/scheduling";
import { formatPrice } from "@/lib/format";
import { SlotPicker } from "./SlotPicker";

const shortName = (name: string) => name.trim().split(/\s+/)[0] || name;

export async function generateMetadata(): Promise<Metadata> {
  const brand = await getBrand();
  return {
    title: `Book a call with ${shortName(brand.name)}`,
    description: `Pick a time that suits you for a one-to-one call with ${brand.name}.`,
    alternates: { canonical: "/consult" },
  };
}

export default async function ConsultPage() {
  const who = shortName((await getBrand()).name);
  return (
    <div className="et-mkt gx-consult">
      <section className="et-mkt-hero is-tight">
        <h1>Book a call with {who}</h1>
        <p>Choose a session, pick a time that suits you and get a confirmation straight away.</p>
      </section>
      <Suspense fallback={<div className="et-skel" style={{ height: 520 }} />}>
        <Picker />
      </Suspense>
    </div>
  );
}

async function Picker() {
  await connection();
  const [types, settings] = await Promise.all([getSessionTypes(), getSchedulingSettings()]);
  if (!types.length)
    return (
      <section className="et-card et-card-pad">
        <p className="et-empty">Online booking isn&apos;t open yet. For speaking and workshops, <Link href="/book">send a request</Link> instead.</p>
      </section>
    );
  const today = localDate(Date.now(), settings.timezone);
  return (
    <SlotPicker
      types={types.map((t) => ({ id: t.id, title: t.title, description: t.description, minutes: t.duration_minutes, note: t.location_note, price: t.price_minor > 0 ? formatPrice(t.price_minor, t.currency) : null }))}
      ownerTimezone={settings.timezone}
      todayKey={dateKey(today.y, today.m, today.d)}
      days={Math.min(settings.max_days_ahead, 62)}
    />
  );
}
