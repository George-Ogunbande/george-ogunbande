import { Suspense } from "react";
import { ActionForm, SubmitButton } from "@/components/dash/ActionForm";
import { PageHead } from "@/components/dash/ui";
import { requireAdmin } from "@/lib/admin";
import { CONTACT_COLUMNS, STEPS, WORKSHOP_COLUMNS, isoToMtLocal, missingFor, type Contact } from "@/lib/workshop";
import { markAttended, saveWorkshop, setAttendanceFinal, setTag } from "./actions";

export const metadata = { title: "Workshop emails" };

export default function WorkshopPage() {
  return (
    <div className="et-page">
      <PageHead title="Workshop emails" sub="The Client Engine workshop: sign-ups, tags and the 13-email sequence. Emails go out by themselves once the details below are filled in." />
      <Suspense fallback={<div className="et-skel" style={{ height: 420 }} />}>
        <Workshop />
      </Suspense>
    </div>
  );
}

const TIMES = [
  ["starts_at", "Workshop starts (Mountain Time)"],
  ["ends_at", "Workshop ends (Mountain Time)"],
  ["offer_deadline", "Offer deadline (Mountain Time)"],
  ["replay_ends_at", "Replay comes down (Mountain Time)"],
] as const;

const LINKS = [
  ["zoom_url", "Zoom link"],
  ["calendar_url", "Add-to-calendar link"],
  ["vip_zoom_url", "VIP hot seat Zoom link"],
  ["replay_url", "Replay link"],
  ["vip_url", "VIP $37 checkout link"],
  ["coaching_url", "Coaching $497 checkout link"],
  ["strategy_call_url", "Strategy call booking link"],
  ["script_kit_url", "Script Kit download link"],
  ["ebook_url", "Small Money Big Brand ebook link"],
] as const;

async function Workshop() {
  const { db } = await requireAdmin("emails");
  const { data: w, error } = await db.from("workshops").select(WORKSHOP_COLUMNS).order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (error)
    return (
      <section className="et-card et-card-pad">
        <h2 style={{ margin: "0 0 4px" }}>One setup step is left</h2>
        <p className="et-muted" style={{ margin: 0 }}>The workshop tables aren't in the database yet. Apply migration 0011_workshop.sql, then reload this page.</p>
      </section>
    );

  const [{ data: contacts }, { data: sends }] = w
    ? await Promise.all([
        db.from("workshop_contacts").select(CONTACT_COLUMNS).eq("workshop_id", w.id).order("registered_at", { ascending: false }).limit(500),
        db.from("workshop_sends").select("email_no, contact_id, workshop_contacts!inner(workshop_id)").eq("workshop_contacts.workshop_id", w.id).limit(20000),
      ])
    : [{ data: [] as Contact[] }, { data: [] }];
  const people = contacts ?? [];
  const sentBy = new Map<number, number>();
  for (const s of sends ?? []) sentBy.set(s.email_no, (sentBy.get(s.email_no) ?? 0) + 1);
  const count = (f: (c: Contact) => boolean) => people.filter(f).length;

  return (
    <div className="et-consult-list">
      <section className="et-card">
        <div className="et-card-head">
          <h2>Workshop details</h2>
        </div>
        <ActionForm action={saveWorkshop} className="et-form et-card-pad">
          {w && <input type="hidden" name="id" value={w.id} />}
          <div className="et-field">
            <label htmlFor="ws-title">Name</label>
            <input id="ws-title" name="title" maxLength={120} defaultValue={w?.title ?? "Client Engine workshop"} />
          </div>
          <div className="et-grid-2">
            {TIMES.map(([k, label]) => (
              <div className="et-field" key={k}>
                <label htmlFor={`ws-${k}`}>{label}</label>
                <input id={`ws-${k}`} name={k} type="datetime-local" defaultValue={isoToMtLocal(w?.[k] ?? null)} />
              </div>
            ))}
          </div>
          <div className="et-grid-2">
            {LINKS.map(([k, label]) => (
              <div className="et-field" key={k}>
                <label htmlFor={`ws-${k}`}>{label}</label>
                <input id={`ws-${k}`} name={k} type="url" placeholder="https://" maxLength={600} defaultValue={w?.[k] ?? ""} />
              </div>
            ))}
          </div>
          <div className="et-field">
            <label htmlFor="ws-gc">Accelerator guarantee: new booked appointments in 30 days</label>
            <input id="ws-gc" name="guarantee_count" inputMode="numeric" defaultValue={w?.guarantee_count ?? 20} />
          </div>
          <div className="et-field">
            <label htmlFor="ws-res">One real client result or quote (used in Email 9 and on the page)</label>
            <textarea id="ws-res" name="client_result" rows={3} maxLength={600} defaultValue={w?.client_result ?? ""} />
          </div>
          <label className="et-check">
            <input type="checkbox" name="active" defaultChecked={w?.active ?? true} />
            Sending is on for this workshop
          </label>
          <div>
            <SubmitButton pendingLabel="Saving…">{w ? "Save details" : "Create the workshop"}</SubmitButton>
          </div>
        </ActionForm>
      </section>

      {w && (
        <>
          <section className="et-card">
            <div className="et-card-head">
              <h2>The 13 emails</h2>
            </div>
            <div className="et-table-wrap">
              <table className="et-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Email</th>
                    <th>Goes to</th>
                    <th>Sent</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {STEPS.map((s) => {
                    const missing = missingFor(s, w);
                    const waitsForFinal = s.afterWorkshop && !w.attendance_final;
                    return (
                      <tr key={s.no}>
                        <td>{s.no}</td>
                        <td>{s.name}</td>
                        <td>{s.to}</td>
                        <td>{sentBy.get(s.no) ?? 0}</td>
                        <td>
                          {missing.length ? (
                            <span className="et-status et-status-amber">Needs: {missing.join(", ")}</span>
                          ) : waitsForFinal ? (
                            <span className="et-status et-status-grey">Waits for attendance</span>
                          ) : (
                            <span className="et-status et-status-green">Ready</span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <p className="et-muted et-card-pad" style={{ margin: 0 }}>
              An email never goes out with a missing link. It waits until the detail is filled in, and is skipped if its time window has passed. Text messages aren't part of this; send those yourself.
            </p>
          </section>

          <section className="et-card">
            <div className="et-card-head">
              <h2>After the workshop</h2>
              {w.attendance_final ? <span className="et-status et-status-green">Attendance is final</span> : <span className="et-status et-status-grey">Not final yet</span>}
            </div>
            <div className="et-card-pad et-form">
              <p className="et-muted" style={{ margin: 0 }}>
                1. Paste the emails of everyone who joined the live Zoom. 2. Tick <b>Attendance is final</b>. Emails 8 to 13 only start after that, so nobody who attended is sent the "you missed it" email by mistake.
              </p>
              <ActionForm action={markAttended} className="et-form">
                <input type="hidden" name="id" value={w.id} />
                <div className="et-field">
                  <label htmlFor="ws-att">Emails of people who attended</label>
                  <textarea id="ws-att" name="emails" rows={4} placeholder="One per line" />
                </div>
                <div>
                  <SubmitButton pendingLabel="Saving…">Mark as attended</SubmitButton>
                </div>
              </ActionForm>
              <form action={setAttendanceFinal}>
                <input type="hidden" name="id" value={w.id} />
                <input type="hidden" name="value" value={w.attendance_final ? "0" : "1"} />
                <button type="submit" className={`et-btn ${w.attendance_final ? "et-btn-ghost" : "et-btn-primary"}`}>
                  {w.attendance_final ? "Reopen attendance" : "Attendance is final: start emails 8 to 13"}
                </button>
              </form>
            </div>
          </section>

          <section className="et-card">
            <div className="et-card-head">
              <h2>People ({people.length})</h2>
              <span className="et-muted">
                {count((c) => c.vip)} VIP, {count((c) => c.attended)} attended, {count((c) => c.coaching)} coaching, {count((c) => !!c.unsubscribed_at)} unsubscribed
              </span>
            </div>
            {people.length === 0 ? (
              <p className="et-muted et-card-pad" style={{ margin: 0 }}>Nobody has registered yet.</p>
            ) : (
              <div className="et-table-wrap">
                <table className="et-table">
                  <thead>
                    <tr>
                      <th>Name</th>
                      <th>Email</th>
                      <th>Tags</th>
                    </tr>
                  </thead>
                  <tbody>
                    {people.map((c) => (
                      <tr key={c.id}>
                        <td>{c.first_name || "No name"}</td>
                        <td>
                          {c.email}
                          {c.unsubscribed_at && <span className="et-status et-status-grey" style={{ marginLeft: 6 }}>Unsubscribed</span>}
                        </td>
                        <td>
                          <div className="et-inline" style={{ gap: 6, flexWrap: "wrap" }}>
                            {(
                              [
                                ["vip", "VIP", c.vip],
                                ["attended", "Attended", c.attended],
                                ["coaching", "Coaching", c.coaching],
                              ] as const
                            ).map(([tag, label, on]) => (
                              <form action={setTag} key={tag}>
                                <input type="hidden" name="id" value={c.id} />
                                <input type="hidden" name="tag" value={tag} />
                                <input type="hidden" name="value" value={on ? "0" : "1"} />
                                <button type="submit" className={`et-btn et-btn-sm ${on ? "et-btn-primary" : "et-btn-ghost"}`} data-tip={on ? `Remove the ${label} tag` : `Add the ${label} tag`}>
                                  {label}
                                </button>
                              </form>
                            ))}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
