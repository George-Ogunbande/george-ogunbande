import { Suspense } from "react";
import { Trash2 } from "lucide-react";
import { ActionForm, SubmitButton } from "@/components/dash/ActionForm";
import { Select } from "@/components/dash/Select";
import { PageHead } from "@/components/dash/ui";
import { requireAdmin } from "@/lib/admin";
import { getSchedulingSettings } from "@/lib/data/scheduling";
import { WEEKDAYS, formatWhen, fromHHMM, toHHMM } from "@/lib/scheduling";
import { addTimeOff, deleteTimeOff, saveSchedulingSettings, saveWeeklyHours } from "./actions";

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
    <div className="et-grid-main et-grid-wide">
      <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <section className="et-card">
          <div className="et-card-head">
            <h2>Weekly hours</h2>
          </div>
          <ActionForm action={saveWeeklyHours} toast className="et-form et-card-pad">
            <ul className="et-week">
              {ORDER.map((day) => {
                const mine = (rules ?? []).filter((r) => r.weekday === day);
                const start = mine.length ? Math.min(...mine.map((r) => r.start_minute)) : fromHHMM("10:00")!;
                const end = mine.length ? Math.max(...mine.map((r) => r.end_minute)) : fromHHMM("16:00")!;
                return (
                  <li key={day}>
                    <label className="et-check et-week-day">
                      <input type="checkbox" name={`on_${day}`} defaultChecked={mine.length > 0} />
                      {WEEKDAYS[day]}
                    </label>
                    <span className="et-week-times">
                      <input type="time" name={`start_${day}`} defaultValue={toHHMM(start)} aria-label={`${WEEKDAYS[day]} opens`} />
                      <span>to</span>
                      <input type="time" name={`end_${day}`} defaultValue={toHHMM(end)} aria-label={`${WEEKDAYS[day]} closes`} />
                    </span>
                  </li>
                );
              })}
            </ul>
            <p className="et-muted" style={{ fontSize: 13 }}>Tick the days you take calls and set your hours. Untick a day to close it.</p>
            <div>
              <SubmitButton pendingLabel="Saving…">Save weekly hours</SubmitButton>
            </div>
          </ActionForm>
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
            <h2>Block time off</h2>
          </div>
          <ActionForm action={addTimeOff} className="et-form et-card-pad">
            <div className="et-form-grid">
              <div className="et-field">
                <label htmlFor="o-from">From ({settings.timezone.replace(/_/g, " ")} time)</label>
                <input id="o-from" name="from" type="datetime-local" required />
              </div>
              <div className="et-field">
                <label htmlFor="o-to">Until ({settings.timezone.replace(/_/g, " ")} time)</label>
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
          <details className="et-more et-card-pad">
          <summary>Booking rules (time zone, notice and more)</summary>
          <ActionForm action={saveSchedulingSettings} className="et-form">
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
          </details>
        </section>
      </div>
    </div>
  );
}
