import { Suspense } from "react";
import Link from "next/link";
import { CalendarCheck, CheckCircle2, Circle, ExternalLink, Video } from "lucide-react";
import { ActionForm, SubmitButton } from "@/components/dash/ActionForm";
import { Select } from "@/components/dash/Select";
import { EmptyMini, PageHead } from "@/components/dash/ui";
import { requireAdmin } from "@/lib/admin";
import { APPOINTMENT_COLUMNS, type AppointmentRow } from "@/lib/data/appointments";
import { getSchedulingSettings } from "@/lib/data/scheduling";
import { formatWhen, minutesLabel } from "@/lib/scheduling";
import { CopyLink } from "@/components/dash/CopyLink";
import { formatPrice } from "@/lib/format";
import { cancelAppointment, markRefunded, updateAppointment } from "./actions";

export const metadata = { title: "Calls" };

type Props = { searchParams: Promise<{ show?: string }> };

const TABS = [
  ["upcoming", "Upcoming"],
  ["past", "Past"],
  ["cancelled", "Cancelled"],
] as const;

export default function CallsPage({ searchParams }: Props) {
  return (
    <div className="et-page">
      <PageHead title="Calls" sub="Calls people have booked from the booking page. Set your hours under Availability." />
      <Suspense fallback={<div className="et-skel" style={{ height: 420 }} />}>
        <Calls searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Calls({ searchParams }: Props) {
  const sp = await searchParams;
  const { db } = await requireAdmin("bookings");
  const show = TABS.find(([k]) => k === sp.show)?.[0] ?? "upcoming";
  const now = new Date().toISOString();

  let query = db.from("appointments").select(APPOINTMENT_COLUMNS);
  if (show === "upcoming") query = query.eq("status", "confirmed").gt("ends_at", now).order("starts_at");
  // Cancelled also lists paid bookings that never confirmed, so a payment that needs refunding is never hidden.
  else if (show === "cancelled") query = query.or("status.eq.cancelled,and(status.eq.expired,paid_at.not.is.null)").order("starts_at", { ascending: false });
  else query = query.not("status", "in", "(cancelled,pending_payment,expired)").or(`status.neq.confirmed,ends_at.lte.${now}`).order("starts_at", { ascending: false });
  const [{ data }, settings, { data: types }] = await Promise.all([query.limit(100), getSchedulingSettings(), db.from("session_types").select("id, title")]);
  const rows: AppointmentRow[] = data ?? [];
  const titles = new Map((types ?? []).map((t) => [t.id, t.title]));

  return (
    <>
      <Setup />
      <nav className="et-seg" aria-label="Filter calls" style={{ marginBottom: 16 }}>
        {TABS.map(([k, label]) => (
          <Link key={k} href={`/admin/consulting?show=${k}`} className={show === k ? "is-on" : undefined} aria-current={show === k ? "page" : undefined}>
            {label}
          </Link>
        ))}
      </nav>
      {!rows.length ? (
        <section className="et-card">
          <EmptyMini icon={CalendarCheck} title={show === "upcoming" ? "No upcoming calls" : "Nothing here"}>
            {show === "upcoming" ? "Once someone books a time, it shows here. Make sure your hours are set under Availability." : "Calls will appear here as they happen."}
          </EmptyMini>
        </section>
      ) : (
        <div className="et-consult-list">
          {rows.map((a) => {
            const minutes = Math.round((Date.parse(a.ends_at) - Date.parse(a.starts_at)) / 60_000);
            const open = a.status === "confirmed";
            return (
              <section key={a.id} className="et-card et-card-pad et-consult-row">
                <div className="et-consult-row-head">
                  <div>
                    <b>{formatWhen(a.starts_at, settings.timezone)}</b>
                    <small className="et-muted">
                      {titles.get(a.session_type_id) ?? "Call"} · {minutesLabel(minutes)}
                    </small>
                  </div>
                  <span className={`et-status et-status-${a.status === "confirmed" ? "blue" : a.status === "completed" ? "green" : a.status === "no_show" ? "amber" : "grey"}`}>{a.status.replace("_", " ")}</span>
                </div>
                <p style={{ margin: "8px 0 0" }}>
                  <b>{a.name}</b> · <a href={`mailto:${a.email}`}>{a.email}</a>
                  {a.phone ? ` · ${a.phone}` : ""}
                </p>
                {a.amount_minor > 0 && a.paid_at && (
                  <p style={{ margin: "8px 0 0" }}>
                    <span className="et-status et-status-green">Paid {formatPrice(a.amount_minor, a.currency)}</span>
                    {a.refunded_at ? <span className="et-status et-status-grey" style={{ marginLeft: 6 }}>Refunded</span> : ["cancelled", "expired"].includes(a.status) && <span className="et-status et-status-amber" style={{ marginLeft: 6 }}>Refund due</span>}
                  </p>
                )}
                {a.paid_at && !a.refunded_at && ["cancelled", "expired"].includes(a.status) && (
                  <form action={markRefunded} style={{ marginTop: 8 }}>
                    <input type="hidden" name="id" value={a.id} />
                    <button type="submit" className="et-btn et-btn-sm" data-tip="Refund it in Paystack first, then mark it here">
                      Mark as refunded
                    </button>
                  </form>
                )}
                {a.notes && <p className="et-consult-note">{a.notes}</p>}
                {a.meeting_link && open && (
                  <p style={{ margin: "8px 0 0" }}>
                    <a href={a.meeting_link} target="_blank" rel="noreferrer">
                      <Video size={13} /> Meeting link
                    </a>
                  </p>
                )}
                {a.status !== "cancelled" && a.status !== "expired" && (
                  <details className="et-more">
                    <summary>Mark as held or add a note</summary>
                  <ActionForm action={updateAppointment} className="et-form et-consult-edit">
                    <input type="hidden" name="id" value={a.id} />
                    <div className="et-field">
                      <label htmlFor={`s-${a.id}`}>Status</label>
                      <Select id={`s-${a.id}`} name="status" defaultValue={a.status}>
                        <option value="confirmed">Confirmed</option>
                        <option value="completed">Held</option>
                        <option value="no_show">No show</option>
                      </Select>
                    </div>
                    <div className="et-field" style={{ flex: 1 }}>
                      <label htmlFor={`n-${a.id}`}>Private notes</label>
                      <input id={`n-${a.id}`} name="staff_notes" maxLength={2000} defaultValue={a.staff_notes ?? ""} placeholder="Only you can see these" />
                    </div>
                    <SubmitButton pendingLabel="Saving…" className="et-btn et-btn-sm">
                      Save
                    </SubmitButton>
                  </ActionForm>
                  </details>
                )}
                {open && Date.parse(a.ends_at) > Date.now() && (
                  <form action={cancelAppointment} style={{ marginTop: 8 }}>
                    <input type="hidden" name="id" value={a.id} />
                    <button type="submit" className="et-btn et-btn-ghost et-btn-sm">
                      Cancel and email {a.name.split(" ")[0]}
                    </button>
                  </form>
                )}
              </section>
            );
          })}
        </div>
      )}
    </>
  );
}

// The booking link to share, and what is still missing before people can book.
async function Setup() {
  const { db } = await requireAdmin("bookings");
  const [{ count: rules }, { count: types }, { count: noLink }] = await Promise.all([
    db.from("availability_rules").select("id", { count: "exact", head: true }),
    db.from("session_types").select("id", { count: "exact", head: true }).eq("active", true),
    db.from("session_types").select("id", { count: "exact", head: true }).eq("active", true).is("meeting_link", null),
  ]);
  const steps = [
    ...((types ?? 0) > 0 ? [{ done: (noLink ?? 0) === 0, label: "Add your Meet or Zoom link, so people get it in their confirmation", href: "/admin/consulting/types", cta: "Add link" }] : []),
    { done: (types ?? 0) > 0, label: "Add a call people can book", href: "/admin/consulting/types", cta: "Add a call" },
    { done: (rules ?? 0) > 0, label: "Set the days and hours you take calls", href: "/admin/consulting/availability", cta: "Set hours" },
  ];
  const ready = steps.every((s) => s.done);
  return (
    <section className="et-card et-card-pad et-consult-setup">
      {ready ? (
        <>
          <h2 style={{ margin: "0 0 4px" }}>You&apos;re taking bookings</h2>
          <p className="et-muted" style={{ margin: "0 0 12px" }}>Share this link anywhere, such as your bio, emails or social posts.</p>
          <div className="et-inline" style={{ gap: 10, flexWrap: "wrap" }}>
            <code className="et-consult-url">/consult</code>
            <CopyLink path="/consult" label="Copy booking link" />
            <Link href="/consult" target="_blank" className="et-btn et-btn-ghost">
              <ExternalLink size={15} /> Open
            </Link>
          </div>
        </>
      ) : (
        <>
          <h2 style={{ margin: "0 0 4px" }}>Get ready for bookings</h2>
          <p className="et-muted" style={{ margin: "0 0 12px" }}>Two quick steps and people can book a call with you.</p>
          <ul className="et-steps">
            {steps.map((s) => (
              <li key={s.label} className={s.done ? "is-done" : undefined}>
                {s.done ? <CheckCircle2 size={18} /> : <Circle size={18} />}
                <span>{s.label}</span>
                {!s.done && (
                  <Link href={s.href} className="et-btn et-btn-primary et-btn-sm">
                    {s.cta}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
