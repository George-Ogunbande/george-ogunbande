import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { CalendarPlus, Video } from "lucide-react";
import { ActionForm, SubmitButton } from "@/components/dash/ActionForm";
import { getAppointmentByToken } from "@/lib/data/appointments";
import { getSchedulingSettings } from "@/lib/data/scheduling";
import { DEFAULT_TIMEZONE, formatWhen, minutesLabel } from "@/lib/scheduling";
import { cancelByToken } from "../../actions";

export const metadata: Metadata = { title: "Your booking", robots: { index: false, follow: false } };

type Props = { params: Promise<{ token: string }>; searchParams: Promise<{ new?: string; cancelled?: string }> };

export default function ManageBooking({ params, searchParams }: Props) {
  return (
    <div className="et-mkt gx-consult">
      <section className="et-mkt-hero is-tight">
        <h1>Your booking</h1>
      </section>
      <Suspense fallback={<div className="et-skel" style={{ height: 320 }} />}>
        <Booking params={params} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Booking({ params, searchParams }: Props) {
  const [{ token }, sp] = await Promise.all([params, searchParams]);
  await connection();
  const [a, settings] = await Promise.all([getAppointmentByToken(token), getSchedulingSettings()]);
  if (!a) notFound();

  const tz = a.visitor_timezone || settings.timezone || DEFAULT_TIMEZONE;
  const minutes = Math.round((Date.parse(a.ends_at) - Date.parse(a.starts_at)) / 60_000);
  const upcoming = a.status === "confirmed" && Date.parse(a.ends_at) > Date.now();
  const canCancel = upcoming && Date.parse(a.starts_at) - Date.now() >= settings.cancel_window_hours * 3_600_000;

  return (
    <div className="et-consult">
      {sp.new && a.status === "confirmed" && <p className="et-flash et-flash-ok">You&apos;re booked. We&apos;ve emailed you the details.</p>}
      {(sp.cancelled || a.status === "cancelled") && <p className="et-flash et-flash-ok">This booking is cancelled.</p>}
      <section className="et-card et-card-pad">
        <h2 style={{ margin: "0 0 4px" }}>{a.title}</h2>
        <p className="et-muted" style={{ margin: "0 0 16px" }}>
          {formatWhen(a.starts_at, tz, { withZone: true })} · {minutesLabel(minutes)}
        </p>
        <dl className="et-kv">
          <dt>Name</dt>
          <dd>{a.name}</dd>
          <dt>Email</dt>
          <dd>{a.email}</dd>
          <dt>Status</dt>
          <dd style={{ textTransform: "capitalize" }}>{a.status.replace("_", " ")}</dd>
        </dl>
        {upcoming && (
          <div className="et-inline" style={{ marginTop: 18, gap: 10, flexWrap: "wrap" }}>
            {a.meeting_link && (
              <a href={a.meeting_link} target="_blank" rel="noreferrer" className="et-btn et-btn-primary">
                <Video size={15} /> Join the call
              </a>
            )}
            <a href={`/api/consult/${a.manage_token}/ics`} className="et-btn">
              <CalendarPlus size={15} /> Add to calendar
            </a>
          </div>
        )}
      </section>
      {upcoming && (
        <section className="et-card et-card-pad">
          <h2 style={{ margin: "0 0 6px" }}>Can&apos;t make it?</h2>
          {canCancel ? (
            <>
              <p className="et-muted">Cancel and the time goes back to the calendar. You can book a new one any time.</p>
              <ActionForm action={cancelByToken} className="et-form">
                <input type="hidden" name="token" value={a.manage_token} />
                <div>
                  <SubmitButton pendingLabel="Cancelling…" className="et-btn">
                    Cancel this booking
                  </SubmitButton>
                </div>
              </ActionForm>
            </>
          ) : (
            <p className="et-muted">Calls can be cancelled online up to {settings.cancel_window_hours} hours before they start. Please reply to your confirmation email to change this one.</p>
          )}
        </section>
      )}
      <p>
        <Link href="/consult">Book another call</Link>
      </p>
    </div>
  );
}
