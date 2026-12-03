import { Suspense } from "react";
import Link from "next/link";
import { CalendarCheck, Mail } from "lucide-react";
import { ActionForm, SubmitButton } from "@/components/dash/ActionForm";
import { Select } from "@/components/dash/Select";
import { requireAdmin } from "@/lib/admin";
import { BOOKING_STATUSES, BOOKING_TONE, type BookingRow, type BookingStatus } from "@/lib/booking";
import { formatDate } from "@/lib/format";
import { updateBooking } from "./actions";

export const metadata = { title: "Bookings" };

type Props = { searchParams: Promise<{ show?: string; page?: string }> };

const PAGE = 20;

export default function BookingsPage({ searchParams }: Props) {
  return (
    <div className="et-page">
      <div className="et-page-head">
        <div>
          <h1>Bookings</h1>
          <p>Requests from the booking page. Reply by email, then keep the status up to date.</p>
        </div>
      </div>
      <Suspense fallback={<div className="et-skel" style={{ height: 480 }} />}>
        <Bookings searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Bookings({ searchParams }: Props) {
  const sp = await searchParams;
  const { db } = await requireAdmin("bookings");
  // An unknown filter means "all". Pages count from 1.
  const status = BOOKING_STATUSES.find((s) => s === sp.show);
  const show = status ?? "all";
  const page = Math.min(1000, Math.max(1, Math.floor(Number(sp.page)) || 1));

  // The tab counts are read as counts, and only one page of requests is loaded at a time.
  const countOf = (s?: BookingStatus) => {
    const q = db.from("bookings").select("id", { count: "exact", head: true });
    return s ? q.eq("status", s) : q;
  };
  const base = db
    .from("bookings")
    .select("id, name, email, organisation, engagement, format, event_date, location, audience, message, status, notes, created_at", { count: "exact" });
  const list = (status ? base.eq("status", status) : base).order("created_at", { ascending: false }).range((page - 1) * PAGE, page * PAGE - 1);
  const [{ data, error, count: matching }, total, ...perStatus] = await Promise.all([list, countOf(), ...BOOKING_STATUSES.map((s) => countOf(s))]);
  const shown = (data ?? []) as BookingRow[];
  const counts = (s: BookingStatus) => perStatus[BOOKING_STATUSES.indexOf(s)]?.count ?? 0;
  const everything = total.count ?? 0;
  const pages = Math.max(1, Math.ceil((matching ?? 0) / PAGE));
  const href = (v: string, n = 1) => `/admin/consulting/requests?show=${v}${n > 1 ? `&page=${n}` : ""}`;

  if (error) {
    return (
      <section className="et-card et-card-pad">
        <b>Bookings aren&apos;t set up yet.</b>
        <p>Run supabase/migrations/0004_bookings.sql on the database, then reload this page.</p>
      </section>
    );
  }

  return (
    <section className="et-card">
      <div className="et-filters">
        <nav className="et-seg" aria-label="Filter bookings">
          {[["all", `All (${everything})`], ...BOOKING_STATUSES.map((s) => [s, `${s} (${counts(s)})`])].map(([v, label]) => (
            <Link key={v} href={href(v)} className={show === v ? "is-on" : ""} style={{ textTransform: "capitalize" }}>
              {label}
            </Link>
          ))}
        </nav>
      </div>
      {shown.length ? (
        <div>
          {shown.map((b) => (
            <details key={b.id} className="et-card-pad" style={{ borderTop: "1px solid var(--a-border)" }}>
              <summary style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap", cursor: "pointer" }}>
                <span className={`et-status et-status-${BOOKING_TONE[b.status]}`}>{b.status}</span>
                <b>{b.name}</b>
                {b.organisation && <span style={{ color: "var(--a-muted)" }}>{b.organisation}</span>}
                <span style={{ color: "var(--a-muted)" }}>{b.engagement}</span>
                <small style={{ marginLeft: "auto", color: "var(--a-muted)" }}>{formatDate(b.created_at)}</small>
              </summary>
              <dl style={{ display: "grid", gridTemplateColumns: "max-content 1fr", gap: "6px 16px", margin: "16px 0" }}>
                <dt>Email</dt>
                <dd>{b.email}</dd>
                <dt>Format</dt>
                <dd>{b.format}</dd>
                <dt>Date</dt>
                <dd>{b.event_date || "Not fixed yet"}</dd>
                {b.location && (
                  <>
                    <dt>Location</dt>
                    <dd>{b.location}</dd>
                  </>
                )}
                {b.audience && (
                  <>
                    <dt>Audience</dt>
                    <dd>{b.audience}</dd>
                  </>
                )}
              </dl>
              <p style={{ whiteSpace: "pre-wrap", padding: 16, border: "1px solid var(--a-border)", borderRadius: 10 }}>{b.message}</p>
              <ActionForm action={updateBooking} className="et-form" toast>
                <input type="hidden" name="id" value={b.id} />
                <div className="et-form-grid">
                  <div className="et-field">
                    <label htmlFor={`s-${b.id}`}>Status</label>
                    <Select id={`s-${b.id}`} name="status" defaultValue={b.status}>
                      {BOOKING_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s[0].toUpperCase() + s.slice(1)}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <div className="et-field et-field-wide">
                    <label htmlFor={`n-${b.id}`}>Private notes</label>
                    <textarea id={`n-${b.id}`} name="notes" rows={3} maxLength={5000} defaultValue={b.notes ?? ""} placeholder="Only staff see this" />
                  </div>
                </div>
                <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
                  <SubmitButton pendingLabel="Saving…">Save</SubmitButton>
                  <a href={`mailto:${b.email}?subject=${encodeURIComponent(`Your booking request: ${b.engagement}`)}`} className="et-btn et-btn-ghost">
                    <Mail size={15} /> Reply by email
                  </a>
                </div>
              </ActionForm>
            </details>
          ))}
          {pages > 1 && (
            <div className="et-pager">
              <span>
                Page {Math.min(page, pages)} of {pages}
              </span>
              <div>
                {page > 1 && (
                  <Link href={href(show, page - 1)} className="et-btn et-btn-ghost et-btn-sm">
                    Prev
                  </Link>
                )}
                {page < pages && (
                  <Link href={href(show, page + 1)} className="et-btn et-btn-ghost et-btn-sm">
                    Next
                  </Link>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="et-cp-empty">
          <span>
            <CalendarCheck size={20} />
          </span>
          <b>{everything ? "Nothing with that status" : "No bookings yet"}</b>
          <p>{everything ? "Try another filter." : "Requests from the booking page will show up here."}</p>
        </div>
      )}
    </section>
  );
}
