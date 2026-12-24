import { Suspense } from "react";
import { connection } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { ActionForm, SubmitButton } from "@/components/dash/ActionForm";
import { Select } from "@/components/dash/Select";
import { holdReason } from "@/lib/brevo/config";
import { LIST_NAME } from "@/lib/brevo/routing";
import { SESSION_ZONE } from "@/lib/client-engine/zone";
import { formatDateTime } from "@/lib/format";
import { formatWhen } from "@/lib/scheduling";
import { changeSession, recordSession, sendQueued, settleQueued, verifyAcceleratorPayment } from "./actions";

export const metadata = { title: "Client Engine leads" };

// Owner view of the six-screen funnel: Scorecard registrations (with saved progress and reminder state) and
// Breakthrough / Accelerator applications. Staff only; the tables have no public access.
export default function ClientEngineLeads() {
  return (
    <div className="et-page">
      <div className="et-page-head">
        <div>
          <h1>Client Engine</h1>
          <p className="et-muted">Scorecard registrations, applications, sessions and what goes to Brevo.</p>
        </div>
      </div>
      <Suspense fallback={<div className="et-skel" style={{ height: 480 }} />}>
        <Body />
      </Suspense>
    </div>
  );
}

const hasStarted = (at: string) => Date.parse(at) <= Date.now();
const STATUS: Record<string, string> = { pending: "Waiting", sending: "Sending", sent: "Sent", suppressed: "Not needed", review: "To review" };
const SESSION: Record<string, string> = { confirmed: "Confirmed", cancelled: "Cancelled", attended: "Attended", no_show: "Missed" };
const VIA: Record<string, string> = { site: "This site", staff: "Staff", callback: "Booking provider" };
const list = (n: number | null) => `${LIST_NAME[n ?? 0] ?? "list"} (#${n})`;
const describe = (q: { action: string; list: number | null }) =>
  q.action === "alert" ? "Alert to George" : q.action === "resume_link" ? "New scorecard link" : q.action === "sync" ? `Results and ${list(q.list)}` : q.action === "remove" ? `Leave ${list(q.list)}` : `Join ${list(q.list)}`;
const who = (contact: string) => (contact.startsWith("alert:") ? "George" : contact);

const KIND: Record<string, string> = { registration: "Scorecard", "apply-free": "Breakthrough (free)", apply: "Accelerator", save: "Saved result", waitlist: "Waitlist", vip: "VIP" };

async function Body() {
  await connection();
  const { db } = await requireAdmin("users");
  const [{ data: reqs }, { data: atts }, { data: books }, { data: queue }, { data: review }, { data: grants }, ...counts] = await Promise.all([
    db.from("ce_requests").select("*").order("received", { ascending: false }).limit(1000),
    db.from("ce_attempts").select("id, email, answers, finished, stopped, remind, recovered, score, priority").order("created", { ascending: false }).limit(1000),
    db.from("ce_bookings").select("*").order("starts_at", { ascending: false }).limit(200),
    db.from("brevo_outbox").select("*").order("seq", { ascending: false }).limit(100),
    db.from("brevo_outbox").select("*").eq("status", "review").order("seq", { ascending: false }).limit(100),
    db.from("ce_consents").select("email, scope").is("revoked_at", null).limit(5000),
    ...(["pending", "sent", "suppressed"] as const).map((status) => db.from("brevo_outbox").select("seq", { count: "exact", head: true }).eq("status", status)),
  ]);
  const [waiting, delivered, skipped] = counts.map((c) => c.count ?? 0);
  const held = holdReason();
  const allowed = new Set((grants ?? []).map((g) => `${g.email}:${g.scope}`));
  const names = new Map((reqs ?? []).map((r) => [r.email, r.name]));
  const att = new Map((atts ?? []).map((a) => [a.id, a]));
  const rows = (reqs ?? []).map((r) => ({ ...r, details: (r.details ?? {}) as Record<string, unknown> }));
  const withSession = new Set((books ?? []).filter((b) => b.status === "confirmed").map((b) => b.application));
  const canBook = rows.filter((r) => r.kind === "apply-free" && !withSession.has(r.id));
  const canPay = rows.filter((r) => r.kind === "apply" && r.status !== "paid");
  const regs = rows.filter((r) => r.kind === "registration");
  const apps = rows.filter((r) => r.kind !== "registration");
  const done = regs.filter((r) => att.get(r.id)?.finished).length;

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <section className="et-card">
        <div className="et-card-pad" style={{ display: "flex", flexWrap: "wrap", gap: 28 }}>
          {[
            [regs.length, "Registrations"],
            [done, "Completed scorecards"],
            [regs.length - done, "Incomplete"],
            [apps.length, "Applications and saves"],
          ].map(([n, l]) => (
            <div key={l}>
              <div style={{ fontSize: 28, fontWeight: 700 }}>{n}</div>
              <div className="et-muted">{l}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="et-card">
        <div className="et-card-head">
          <h2>Delivery to Brevo</h2>
          <span className={`et-tag${held ? " is-warn" : ""}`}>{held ? "On hold" : "On"}</span>
        </div>
        <dl className="et-kv et-card-pad">
          <dt>Waiting</dt>
          <dd>{waiting}</dd>
          <dt>Sent</dt>
          <dd>{delivered}</dd>
          <dt>Not needed</dt>
          <dd>{skipped}</dd>
          <dt>To review</dt>
          <dd>{review?.length ?? 0}</dd>
        </dl>
        {held ? (
          <p className="et-flash et-flash-warn" style={{ margin: "0 20px 20px" }}>
            {held}. Everything below is saved and keeps its place in the queue.
          </p>
        ) : (
          <div style={{ padding: "0 20px 20px" }}>
            <ActionForm action={sendQueued} toast className="et-ce-act">
              <SubmitButton className="et-btn et-btn-primary et-btn-sm" pendingLabel="Sending…">
                Send what is due now
              </SubmitButton>
            </ActionForm>
          </div>
        )}
        {!!review?.length && (
          <div className="et-table-wrap">
            <table className="et-table">
              <thead>
                <tr>
                  <th>Needs review</th>
                  <th>For</th>
                  <th>Problem</th>
                  <th>When</th>
                  <th aria-label="Actions" />
                </tr>
              </thead>
              <tbody>
                {review.map((q) => (
                  <tr key={q.seq}>
                    <td>{describe(q)}</td>
                    <td>{who(q.contact)}</td>
                    <td style={{ maxWidth: 420, whiteSpace: "normal" }}>{q.note}</td>
                    <td>{formatDateTime(q.created_at)}</td>
                    <td>
                      <ActionForm action={settleQueued} toast className="et-ce-act">
                        <input type="hidden" name="seq" value={q.seq} />
                        <button type="submit" name="move" value="retry" className="et-btn et-btn-primary et-btn-sm">
                          Try again
                        </button>
                        <button type="submit" name="move" value="dismiss" className="et-btn et-btn-ghost et-btn-sm">
                          Dismiss
                        </button>
                      </ActionForm>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {!!queue?.length && (
          <details className="et-more" style={{ padding: "0 20px 20px" }}>
            <summary>Latest {queue.length} actions</summary>
            <div className="et-table-wrap">
              <table className="et-table">
                <thead>
                  <tr>
                    <th>Action</th>
                    <th>For</th>
                    <th>Status</th>
                    <th>Note</th>
                    <th>Due</th>
                  </tr>
                </thead>
                <tbody>
                  {queue.map((q) => (
                    <tr key={q.seq}>
                      <td>{describe(q)}</td>
                      <td>{who(q.contact)}</td>
                      <td>
                        <span className={`et-tag${q.status === "review" ? " is-warn" : ""}`}>{STATUS[q.status] ?? q.status}</span>
                      </td>
                      <td style={{ maxWidth: 380, whiteSpace: "normal" }}>{q.note}</td>
                      <td>{formatDateTime(q.due_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        )}
      </section>

      <section className="et-card">
        <div className="et-card-head">
          <h2>Breakthrough Sessions ({books?.length ?? 0})</h2>
        </div>
        {!!canBook.length && (
          <ActionForm action={recordSession} toast className="et-form-line et-card-pad">
            <div className="et-field">
              <label htmlFor="ce-app">Record a session for</label>
              <Select id="ce-app" name="application" defaultValue="" required>
                <option value="" disabled>
                  Choose an applicant
                </option>
                {canBook.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.email})
                  </option>
                ))}
              </Select>
            </div>
            <div className="et-field">
              <label htmlFor="ce-time">Date and time (Edmonton)</label>
              <input id="ce-time" type="datetime-local" name="time" required />
            </div>
            <SubmitButton className="et-btn et-btn-primary et-btn-sm" pendingLabel="Saving…">
              Save session
            </SubmitButton>
          </ActionForm>
        )}
        {books?.length ? (
          <div className="et-table-wrap">
            <table className="et-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Session</th>
                  <th>Status</th>
                  <th>Booked through</th>
                  <th>Update</th>
                </tr>
              </thead>
              <tbody>
                {books.map((b) => {
                  const started = hasStarted(b.starts_at);
                  return (
                    <tr key={b.id}>
                      <td>
                        {names.get(b.email)}
                        <br />
                        <small className="et-muted">{b.email}</small>
                      </td>
                      <td>{formatWhen(b.starts_at, SESSION_ZONE, { withZone: true })}</td>
                      <td>
                        <span className="et-tag">{SESSION[b.status] ?? b.status}</span>
                      </td>
                      <td>{VIA[b.provider] ?? b.provider}</td>
                      <td>
                        {b.status === "confirmed" && (
                          <div style={{ display: "grid", gap: 8 }}>
                            {started ? (
                              <ActionForm action={changeSession} toast className="et-ce-act">
                                <input type="hidden" name="id" value={b.id} />
                                <label className="et-check">
                                  <input type="checkbox" name="agreed" /> Agreed to follow-up emails
                                </label>
                                <button type="submit" name="move" value="attended" className="et-btn et-btn-primary et-btn-sm">
                                  Attended
                                </button>
                                <button type="submit" name="move" value="no_show" className="et-btn et-btn-ghost et-btn-sm">
                                  Missed it
                                </button>
                              </ActionForm>
                            ) : (
                              <ActionForm action={changeSession} toast className="et-ce-act">
                                <input type="hidden" name="id" value={b.id} />
                                <input type="datetime-local" name="time" aria-label="New date and time (Edmonton)" />
                                <button type="submit" name="move" value="rescheduled" className="et-btn et-btn-primary et-btn-sm">
                                  Move
                                </button>
                                <button type="submit" name="move" value="cancelled" className="et-btn et-btn-ghost et-btn-sm">
                                  Cancel session
                                </button>
                              </ActionForm>
                            )}
                          </div>
                        )}
                        {b.status === "attended" && !allowed.has(`${b.email}:breakthrough_followup`) && (
                          <ActionForm action={changeSession} toast className="et-ce-act">
                            <input type="hidden" name="id" value={b.id} />
                            <input type="hidden" name="agreed" value="on" />
                            <button type="submit" name="move" value="agreed" className="et-btn et-btn-ghost et-btn-sm">
                              They agreed to follow-up emails
                            </button>
                          </ActionForm>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="et-card-pad et-muted">No sessions yet.</p>
        )}
      </section>

      {!!canPay.length && (
        <section className="et-card">
          <div className="et-card-head">
            <h2>Accelerator payments</h2>
          </div>
          <ActionForm action={verifyAcceleratorPayment} toast className="et-form-line et-card-pad">
            <div className="et-field">
              <label htmlFor="ce-pay-app">Applicant</label>
              <Select id="ce-pay-app" name="application" defaultValue="" required>
                <option value="" disabled>
                  Choose an applicant
                </option>
                {canPay.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.email})
                  </option>
                ))}
              </Select>
            </div>
            <div className="et-field">
              <label htmlFor="ce-pay-id">Stripe payment id</label>
              <input id="ce-pay-id" name="payment" required maxLength={200} placeholder="pi_... or cs_..." />
            </div>
            <SubmitButton className="et-btn et-btn-primary et-btn-sm" pendingLabel="Checking…">
              Check with Stripe
            </SubmitButton>
          </ActionForm>
        </section>
      )}

      <section className="et-card">
        <div className="et-card-head">
          <h2>Scorecard registrations ({regs.length})</h2>
        </div>
        <div className="et-table-wrap">
          <table className="et-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Progress</th>
                <th>Scores (get / follow / keep)</th>
                <th>Score</th>
                <th>Reminders</th>
                <th>Source</th>
                <th>Registered</th>
              </tr>
            </thead>
            <tbody>
              {regs.map((r) => {
                const a = att.get(r.id);
                const n = a ? (JSON.parse(a.answers) as number[]).length : 0;
                const scores = r.details.scores as number[] | undefined;
                const rem = !a?.remind ? "Not requested" : a.stopped ? "Stopped" : a.finished ? "Ended (finished)" : "Requested";
                return (
                  <tr key={r.id}>
                    <td>{r.name}</td>
                    <td>{r.email}</td>
                    <td>{a?.finished ? "Finished" : `${n} / 12`}{a?.recovered ? " (came back)" : ""}</td>
                    <td>{scores ? scores.join(" / ") : ""}</td>
                    <td>{a?.finished && a.score !== null ? `${a.score}/100, ${a.priority} first` : ""}</td>
                    <td>{rem}</td>
                    <td>{r.source}</td>
                    <td>{formatDateTime(r.received)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="et-card">
        <div className="et-card-head">
          <h2>Applications and saved results ({apps.length})</h2>
        </div>
        <div className="et-table-wrap">
          <table className="et-table">
            <thead>
              <tr>
                <th>Form</th>
                <th>Name</th>
                <th>Email</th>
                <th>Business</th>
                <th>Status</th>
                <th>Fit score</th>
                <th>Tips opt-in</th>
                <th>Goal</th>
                <th>When</th>
              </tr>
            </thead>
            <tbody>
              {apps.map((r) => {
                const d = r.details as Record<string, string | boolean | { score: number } | null>;
                const res = d.result as { score: number } | null;
                return (
                  <tr key={r.id}>
                    <td>{KIND[r.kind] ?? r.kind}</td>
                    <td>{r.name}</td>
                    <td>{r.email}</td>
                    <td>{String(d.type ?? "")}</td>
                    <td>{r.status}</td>
                    <td>{res ? res.score : ""}</td>
                    <td>{d.mail ? "Yes" : "No"}</td>
                    <td style={{ maxWidth: 360, whiteSpace: "normal" }}>{String(d.goal ?? "")}</td>
                    <td>{formatDateTime(r.received)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
