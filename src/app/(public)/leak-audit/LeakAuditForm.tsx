"use client";
import { useActionState, useEffect, useMemo, useState } from "react";
import { bookAppointment, loadSlots } from "../consult/actions";
import { track } from "@/lib/academy/track";

type T = { title: string; leakLabel: string; leaks: string[]; slotLabel: string; button: string; fine: string; noTimes: string };

const label = (iso: string, tz: string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: tz, weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }).format(new Date(iso)).replace(/\./g, "");

// Booking form for the free 15-minute leak audit: contact details, the leak, and the next open 15-minute slots from
// George's availability. The scorecard result (system and score from the link) goes into the booking notes.
export function LeakAuditForm({ typeId, todayKey, days, ownerTimezone, scorecard, t }: { typeId: string; todayKey: string; days: number; ownerTimezone: string; scorecard: string; t: T }) {
  const [state, action, pending] = useActionState(bookAppointment, null);
  const [slots, setSlots] = useState<string[] | null>(null);
  const [start, setStart] = useState<string | null>(null);
  const [all, setAll] = useState(false);
  const [tz, setTz] = useState(ownerTimezone);
  const [biz, setBiz] = useState("");
  const [leak, setLeak] = useState(t.leaks[0] ?? "");

  useEffect(() => {
    const own = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (own) setTz(own);
    loadSlots(typeId, todayKey, days).then((res) => {
      const list = "error" in res ? [] : res.slots;
      setSlots(list);
      setStart(list[0] ?? null);
    });
  }, [typeId, todayKey, days]);

  const shown = useMemo(() => (all ? (slots ?? []) : (slots ?? []).slice(0, 6)), [slots, all]);
  const notes = [`Business and website: ${biz}`, `Losing the most customers at: ${leak}`, scorecard && `Scorecard: ${scorecard}`].filter(Boolean).join("\n");

  return (
    <form action={action} className="ge-form" onSubmit={() => track("Lead", { content_name: "Free leak audit" })}>
      <h2 className="ge-serif" style={{ fontSize: 24 }}>
        {t.title}
      </h2>
      <input type="hidden" name="type_id" value={typeId} />
      <input type="hidden" name="start" value={start ?? ""} />
      <input type="hidden" name="tz" value={tz} />
      <input type="hidden" name="notes" value={notes} />
      <input type="hidden" name="after" value="leak-audit" />
      <div className="ge-pair">
        <label className="ge-field">
          First name
          <input name="name" type="text" autoComplete="given-name" required minLength={2} />
        </label>
        <label className="ge-field">
          Phone
          <input name="phone" type="tel" autoComplete="tel" />
        </label>
      </div>
      <label className="ge-field">
        Email
        <input name="email" type="email" autoComplete="email" required />
      </label>
      <label className="ge-field">
        Business name and website
        <input type="text" value={biz} onChange={(e) => setBiz(e.target.value)} required />
      </label>
      <label className="ge-field">
        {t.leakLabel}
        <select value={leak} onChange={(e) => setLeak(e.target.value)}>
          {t.leaks.map((l) => (
            <option key={l}>{l}</option>
          ))}
        </select>
      </label>
      <div className="ge-form" style={{ gap: 8 }}>
        <span style={{ fontSize: 14, fontWeight: 500 }} id="ge-slots">
          {t.slotLabel}
        </span>
        {slots === null ? (
          <div className="et-skel" style={{ height: 96 }} />
        ) : slots.length === 0 ? (
          <p className="ge-small" style={{ fontSize: 14 }}>
            {t.noTimes}
          </p>
        ) : (
          <>
            <div className="ge-slots" role="group" aria-labelledby="ge-slots">
              {shown.map((s) => (
                <button key={s} type="button" className="ge-slot" aria-pressed={s === start} onClick={() => setStart(s)}>
                  {label(s, tz)}
                </button>
              ))}
            </div>
            {slots.length > 6 && (
              <button type="button" className="ge-more" onClick={() => setAll(!all)}>
                {all ? "Fewer times" : `More times (${slots.length - 6})`}
              </button>
            )}
            <span className="ge-small" style={{ fontSize: 12 }}>
              Times are in {tz.replace(/_/g, " ")}.
            </span>
          </>
        )}
      </div>
      <div className="ge-hp" aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {state?.error && (
        <p className="ge-err" role="alert">
          {state.error}
        </p>
      )}
      <button type="submit" className="ge-btn" disabled={pending || !start}>
        {pending ? "Booking…" : t.button}
      </button>
      <p className="ge-small" style={{ fontSize: 12 }}>
        {t.fine} <a href="/privacy">Privacy Policy</a>
      </p>
    </form>
  );
}
