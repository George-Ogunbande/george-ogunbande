import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { pageContent } from "@/lib/site-content/server";
import { getAppointmentByToken } from "@/lib/data/appointments";
import { getSchedulingSettings } from "@/lib/data/scheduling";
import "../../../engine.css";

export const metadata: Metadata = { title: "You're booked", robots: { index: false, follow: false } };

// Confirmation after booking a free leak audit (the booking's private link, so it can be revisited).
export default function BookedPage({ params }: { params: Promise<{ token: string }> }) {
  return (
    <div className="ge">
      <section className="ge-wrap ge-narrow" style={{ paddingBottom: 96 }}>
        <Suspense fallback={<div className="et-skel" style={{ height: 260 }} />}>
          <Booked params={params} />
        </Suspense>
      </section>
    </div>
  );
}

async function Booked({ params }: { params: Promise<{ token: string }> }) {
  await connection();
  const { token } = await params;
  const [a, c, settings] = await Promise.all([getAppointmentByToken(token), pageContent("leakAudit"), getSchedulingSettings()]);
  if (!a) notFound();
  const tz = a.visitor_timezone || settings.timezone;
  const when = new Intl.DateTimeFormat("en-CA", { timeZone: tz, weekday: "long", month: "long", day: "numeric", hour: "numeric", minute: "2-digit", timeZoneName: "short" }).format(new Date(a.starts_at));
  return (
    <div className="ge-card" style={{ gap: 14 }}>
      <p className="ge-eyebrow">{c.t("eyebrow")}</p>
      <h1 className="ge-serif" style={{ fontSize: 36 }}>
        {c.t("bookedTitle")}
      </h1>
      <p className="ge-lead" style={{ fontSize: 16 }}>
        Your leak audit is set for <b>{when}</b>. {c.t("bookedText")}
      </p>
      <div className="ge-chips">
        <Link href={`/consult/manage/${token}`} className="ge-btn is-line">
          Change or cancel
        </Link>
        <Link href="/client-engine" className="ge-btn">
          Back to the Client Engine
        </Link>
      </div>
    </div>
  );
}
