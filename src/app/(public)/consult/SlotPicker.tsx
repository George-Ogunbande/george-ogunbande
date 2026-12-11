"use client";
import { useEffect, useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { ActionForm, SubmitButton } from "@/components/dash/ActionForm";
import { minutesLabel } from "@/lib/scheduling";
import { bookAppointment, loadSlots } from "./actions";

type Type = { id: string; title: string; description: string | null; minutes: number; note: string | null; price: string | null };

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// The calendar day (YYYY-MM-DD) of an instant, as seen in the visitor's time zone.
const dayIn = (iso: string, tz: string) => new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));
const timeIn = (iso: string, tz: string) => new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(iso));

export function SlotPicker({ types, ownerTimezone, todayKey, days }: { types: Type[]; ownerTimezone: string; todayKey: string; days: number }) {
  const [typeId, setTypeId] = useState(types[0].id);
  const [tz, setTz] = useState(ownerTimezone);
  const [slots, setSlots] = useState<string[] | null>(null);
  const [error, setError] = useState("");
  const [month, setMonth] = useState<string>(todayKey.slice(0, 7));
  const [day, setDay] = useState<string | null>(null);
  const [start, setStart] = useState<string | null>(null);
  const type = types.find((t) => t.id === typeId) ?? types[0];

  // The visitor's own time zone, known only in the browser.
  useEffect(() => {
    const own = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (own) setTz(own);
  }, []);

  useEffect(() => {
    let live = true;
    setSlots(null);
    setError("");
    setDay(null);
    setStart(null);
    loadSlots(typeId, todayKey, days).then((res) => {
      if (!live) return;
      if ("error" in res) {
        setError(res.error);
        setSlots([]);
        return;
      }
      setSlots(res.slots);
      const first = res.slots[0];
      if (first) setMonth(dayIn(first, tz).slice(0, 7));
    });
    return () => {
      live = false;
    };
    // The time zone only changes how slots are grouped, not which ones exist.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [typeId, todayKey, days]);

  const byDay = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const s of slots ?? []) {
      const k = dayIn(s, tz);
      map.set(k, [...(map.get(k) ?? []), s]);
    }
    return map;
  }, [slots, tz]);

  const [year, mon] = month.split("-").map(Number);
  const first = new Date(Date.UTC(year, mon - 1, 1));
  const lead = (first.getUTCDay() + 6) % 7;
  const count = new Date(Date.UTC(year, mon, 0)).getUTCDate();
  const months = [...new Set([...byDay.keys()].map((k) => k.slice(0, 7)))].sort();
  const canPrev = months.some((m) => m < month);
  const canNext = months.some((m) => m > month);
  const move = (dir: -1 | 1) => {
    const target = dir === -1 ? [...months].reverse().find((m) => m < month) : months.find((m) => m > month);
    if (target) setMonth(target);
  };

  return (
    <div className="et-consult">
      <section className="et-card">
        <div className="et-card-head">
          <h2>1. Choose a session</h2>
        </div>
        <div className="et-consult-types" role="radiogroup" aria-label="Session">
          {types.map((t) => (
            <button type="button" key={t.id} role="radio" aria-checked={t.id === typeId} className={`et-consult-type${t.id === typeId ? " is-on" : ""}`} onClick={() => setTypeId(t.id)}>
              <b>{t.title}</b>
              <small>
                <Clock size={12} /> {minutesLabel(t.minutes)}
                {t.note ? ` · ${t.note}` : ""}
                {` · ${t.price ?? "Free"}`}
              </small>
              {t.description && <span>{t.description}</span>}
            </button>
          ))}
        </div>
      </section>

      <section className="et-card">
        <div className="et-card-head">
          <h2>2. Pick a time</h2>
          <small className="et-muted">Times are in {tz.replace(/_/g, " ")}</small>
        </div>
        {error && <p className="et-flash et-flash-err">{error}</p>}
        {slots === null ? (
          <div className="et-skel" style={{ height: 280 }} />
        ) : !slots.length ? (
          <p className="et-empty">No times are open right now. Please check back soon.</p>
        ) : (
          <div className="et-consult-pick">
            <div className="et-cal">
              <div className="et-cal-head">
                <button type="button" className="et-icon-btn" onClick={() => move(-1)} disabled={!canPrev} aria-label="Earlier month">
                  <ChevronLeft size={16} />
                </button>
                <b>
                  {MONTHS[mon - 1]} {year}
                </b>
                <button type="button" className="et-icon-btn" onClick={() => move(1)} disabled={!canNext} aria-label="Later month">
                  <ChevronRight size={16} />
                </button>
              </div>
              <div className="et-cal-grid">
                {DAYS.map((d) => (
                  <span key={d} className="et-cal-dow">
                    {d}
                  </span>
                ))}
                {Array.from({ length: lead }, (_, i) => (
                  <span key={`b${i}`} />
                ))}
                {Array.from({ length: count }, (_, i) => {
                  const key = `${month}-${String(i + 1).padStart(2, "0")}`;
                  const open = byDay.has(key);
                  return (
                    <button
                      type="button"
                      key={key}
                      disabled={!open}
                      className={`et-cal-day${day === key ? " is-on" : ""}${open ? " is-open" : ""}`}
                      onClick={() => {
                        setDay(key);
                        setStart(null);
                      }}
                    >
                      {i + 1}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="et-consult-times">
              {day ? (
                (byDay.get(day) ?? []).map((s) => (
                  <button type="button" key={s} className={`et-consult-time${start === s ? " is-on" : ""}`} onClick={() => setStart(s)}>
                    {timeIn(s, tz)}
                  </button>
                ))
              ) : (
                <p className="et-muted">Pick a day to see the open times.</p>
              )}
            </div>
          </div>
        )}
      </section>

      {start && (
        <section className="et-card">
          <div className="et-card-head">
            <h2>3. Your details</h2>
          </div>
          <ActionForm action={bookAppointment} className="et-form et-card-pad">
            <p className="et-consult-summary">
              <b>{type.title}</b>, {minutesLabel(type.minutes)}, on{" "}
              <b>
                {new Intl.DateTimeFormat("en-GB", { timeZone: tz, weekday: "long", day: "numeric", month: "long" }).format(new Date(start))} at {timeIn(start, tz)}
              </b>
            </p>
            <input type="hidden" name="type_id" value={type.id} />
            <input type="hidden" name="start" value={start} />
            <input type="hidden" name="tz" value={tz} />
            <div className="et-form-grid">
              <div className="et-field">
                <label htmlFor="c-name">Your name</label>
                <input id="c-name" name="name" required minLength={2} maxLength={100} autoComplete="name" />
              </div>
              <div className="et-field">
                <label htmlFor="c-email">Email</label>
                <input id="c-email" name="email" type="email" required maxLength={200} autoComplete="email" />
              </div>
              <div className="et-field">
                <label htmlFor="c-phone">Phone (optional)</label>
                <input id="c-phone" name="phone" maxLength={40} autoComplete="tel" />
              </div>
              <div className="et-field et-field-wide">
                <label htmlFor="c-notes">What would you like to talk about? (optional)</label>
                <textarea id="c-notes" name="notes" rows={4} maxLength={2000} />
              </div>
            </div>
            {/* Hidden from people; bots fill it in. */}
            <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="et-hp" />
            <div>
              <SubmitButton pendingLabel={type.price ? "Opening payment…" : "Booking…"}>{type.price ? `Continue to pay ${type.price}` : "Confirm booking"}</SubmitButton>
              {type.price && <p className="et-muted" style={{ fontSize: 12.5, marginTop: 8 }}>Your time is held while you pay on Paystack. You will be brought back here to see your booking.</p>}
            </div>
          </ActionForm>
        </section>
      )}
    </div>
  );
}
