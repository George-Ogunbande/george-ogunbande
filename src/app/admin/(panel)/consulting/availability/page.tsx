import { Suspense } from "react";
import { Trash2 } from "lucide-react";
import { ActionForm, SubmitButton } from "@/components/dash/ActionForm";
import { Select } from "@/components/dash/Select";
import { PageHead } from "@/components/dash/ui";
import { requireAdmin } from "@/lib/admin";
import { getSchedulingSettings } from "@/lib/data/scheduling";
import { WEEKDAYS, formatWhen, toHHMM } from "@/lib/scheduling";
import { addHours, addTimeOff, deleteHours, deleteTimeOff, saveSchedulingSettings } from "./actions";

export const metadata = { title: "Availability" };

// Monday first, like the booking calendar.
const ORDER = [1, 2, 3, 4, 5, 6, 0];

export default function AvailabilityPage() {
  return (
    <div className="et-page">
      <PageHead title="Availability" sub="The hours people can book calls, in your time zone. Existing bookings are never moved." />
      <Suspense fallback={<div className="et-skel" style={{ height: 480 }} />}>
        <Availability />
      </Suspense>
    </div>
  );
}

async function Availability() {
  const { db } = await requireAdmin("scheduling");
  const now = new Date().toISOString();
  const [settings, { data: rules }, { data: off }] = await Promise.all([
    getSchedulingSettings(),
    db.from("availability_rules").select("id, weekday, start_minute, end_minute").order("start_minute"),
    db.from("availability_exceptions").select("id, starts_at, ends_at, reason").gt("ends_at", now).order("starts_at"),
  ]);

  return (
    <div className="et-grid-main" style={{ gridTemplateColumns: "minmax(0,1fr) 380px" }}>
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <section className="et-card">
          <div className="et-card-head">
            <h2>Weekly hours</h2>
          </div>
          <ul className="et-people">
            {ORDER.map((day) => {
              const mine = (rules ?? []).filter((r) => r.weekday === day);
              return (
                <li key={day}>
                  <span className="et-people-main">
                    <b>{WEEKDAYS[day]}</b>
                    {mine.length ? (
                      <span className="et-consult-ranges">
                        {mine.map((r) => (
                          <form key={r.id} action={deleteHours} className="et-consult-range">
                            <input type="hidden" name="id" value={r.id} />
                            <span>
                              {toHHMM(r.start_minute)} to {toHHMM(r.end_minute)}
                            </span>
                            <button type="submit" className="et-icon-btn" aria-label={`Remove ${toHHMM(r.start_minute)} to ${toHHMM(r.end_minute)} on ${WEEKDAYS[day]}`}>
                              <Trash2 size={13} />
                            </button>
                          </form>
                        ))}
                      </span>
                    ) : (
                      <small className="et-muted">Not available</small>
                    )}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="et-card">
          <div className="et-card-head">
            <h2>Time off</h2>
          </div>
          {off?.length ? (
            <ul className="et-people">
              {off.map((o) => (
                <li key={o.id}>
                  <span className="et-people-main">
                    <b>{formatWhen(o.starts_at, settings.timezone)}</b>
                    <small>
                      until {formatWhen(o.ends_at, settings.timezone)}
                      {o.reason ? ` · ${o.reason}` : ""}
                    </small>
                  </span>
                  <form action={deleteTimeOff}>
                    <input type="hidden" name="id" value={o.id} />
                    <button type="submit" className="et-icon-btn" aria-label="Remove time off">
                      <Trash2 size={14} />
                    </button>
                  </form>
                </li>
              ))}
            </ul>
          ) : (
            <p className="et-empty">No time off planned.</p>
          )}
        </section>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <section className="et-card">
          <div className="et-card-head">
            <h2>Add opening hours</h2>
          </div>
          <ActionForm action={addHours} className="et-form et-card-pad">
            <div className="et-field">
              <label>Days</label>
              <div className="et-consult-days">
                {ORDER.map((d) => (
                  <label key={d} className="et-check">
                    <input type="checkbox" name="days" value={d} defaultChecked={d >= 1 && d <= 5} />
                    {WEEKDAYS[d].slice(0, 3)}
                  </label>
                ))}
              </div>
            </div>
            <div className="et-form-grid">
              <div className="et-field">
                <label htmlFor="h-start">From</label>
                <input id="h-start" name="start" type="time" required defaultValue="10:00" />
              </div>
              <div className="et-field">
                <label htmlFor="h-end">Until</label>
                <input id="h-end" name="end" type="time" required defaultValue="16:00" />
              </div>
            </div>
            <div>
              <SubmitButton pendingLabel="Adding…">Add hours</SubmitButton>
            </div>
          </ActionForm>
        </section>

        <section className="et-card">
          <div className="et-card-head">
            <h2>Block time off</h2>
          </div>
          <ActionForm action={addTimeOff} className="et-form et-card-pad">
            <div className="et-form-grid">
              <div className="et-field">
                <label htmlFor="o-from">From</label>
                <input id="o-from" name="from" type="datetime-local" required />
              </div>
              <div className="et-field">
                <label htmlFor="o-to">Until</label>
                <input id="o-to" name="to" type="datetime-local" required />
              </div>
            </div>
            <div className="et-field">
              <label htmlFor="o-reason">Reason (optional, only you see it)</label>
              <input id="o-reason" name="reason" maxLength={200} />
            </div>
            <div>
              <SubmitButton pendingLabel="Saving…">Block these times</SubmitButton>
            </div>
          </ActionForm>
        </section>

        <section className="et-card">
          <div className="et-card-head">
            <h2>Booking rules</h2>
          </div>
          <ActionForm action={saveSchedulingSettings} className="et-form et-card-pad">
            <div className="et-field">
              <label htmlFor="r-tz">Your time zone</label>
              <input id="r-tz" name="timezone" required maxLength={64} defaultValue={settings.timezone} list="r-tz-list" />
              <datalist id="r-tz-list">
                {["Africa/Lagos", "Africa/Accra", "Africa/Nairobi", "Africa/Johannesburg", "Europe/London", "America/New_York", "America/Los_Angeles", "Asia/Dubai"].map((z) => (
                  <option key={z} value={z} />
                ))}
              </datalist>
            </div>
            <div className="et-form-grid">
              <div className="et-field">
                <label htmlFor="r-notice">Minimum notice (hours)</label>
                <input id="r-notice" name="min_notice_hours" type="number" min={0} max={336} required defaultValue={settings.min_notice_hours} />
              </div>
              <div className="et-field">
                <label htmlFor="r-ahead">Booking window (days)</label>
                <input id="r-ahead" name="max_days_ahead" type="number" min={1} max={60} required defaultValue={Math.min(settings.max_days_ahead, 60)} />
              </div>
              <div className="et-field">
                <label htmlFor="r-step">Slots start every</label>
                <Select id="r-step" name="slot_step_minutes" defaultValue={String(settings.slot_step_minutes)}>
                  {[10, 15, 20, 30, 60].map((m) => (
                    <option key={m} value={m}>
                      {m} minutes
                    </option>
                  ))}
                </Select>
              </div>
              <div className="et-field">
                <label htmlFor="r-cancel">Cancel online until (hours before)</label>
                <input id="r-cancel" name="cancel_window_hours" type="number" min={0} max={168} required defaultValue={settings.cancel_window_hours} />
              </div>
            </div>
            <div>
              <SubmitButton pendingLabel="Saving…">Save rules</SubmitButton>
            </div>
          </ActionForm>
        </section>
      </div>
    </div>
  );
}
