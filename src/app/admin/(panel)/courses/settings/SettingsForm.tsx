"use client";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Uploader } from "@/components/dash/Uploader";
import type { Academy } from "@/lib/academy/catalog";
import type { FormState } from "@/lib/form-state";
import { saveAcademySettings } from "../actions";

const dollars = (c: number) => (c / 100).toFixed(2).replace(/\.00$/, "");

function Save() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="et-btn et-btn-primary" disabled={pending}>
      {pending ? "Saving…" : "Save"}
    </button>
  );
}

export function SettingsForm({ prices, videos, programTitle }: { prices: Academy["prices"]; videos: Academy["videos"]; programTitle: string }) {
  const [state, action] = useActionState<FormState, FormData>(saveAcademySettings, null);
  const price = (name: string, label: string, value: number, hint: string) => (
    <div className="et-field">
      <label htmlFor={`s-${name}`}>{label}</label>
      <div className="et-cp-affix">
        <span>$</span>
        <input id={`s-${name}`} name={name} inputMode="decimal" defaultValue={dollars(value)} required />
      </div>
      <small>{hint}</small>
    </div>
  );
  return (
    <form action={action} style={{ display: "grid", gap: 16 }}>
      {state?.error && <p className="et-flash et-flash-warn">{state.error}</p>}
      {state?.ok && <p className="et-flash">{state.ok}</p>}
      <section className="et-card et-card-pad et-cp-sec" style={{ display: "grid", gap: 14 }}>
        <h2>Prices (CAD)</h2>
        <div className="et-form-grid">
          {price("price_pro", "Pro, one course", prices.pro, "One-time, unlocks one course's workbook and feedback.")}
          {price("price_program", "Customer Growth Program", prices.program, "One-time. On sale once every course is live.")}
          {price("price_all_month", "All-Access, monthly", prices.allAccessMonth, "Renews monthly until cancelled.")}
          {price("price_all_year", "All-Access, yearly", prices.allAccessYear, "Renews yearly until cancelled.")}
        </div>
      </section>
      <section className="et-card et-card-pad et-cp-sec" style={{ display: "grid", gap: 14 }}>
        <h2>Academy videos</h2>
        <div className="et-field">
          <label htmlFor="s-welcome">Welcome video (sign-up and sign-in pages)</label>
          <input id="s-welcome" name="welcome_video" type="url" defaultValue={videos.welcome ?? ""} placeholder="YouTube or Vimeo link" />
        </div>
        <Uploader name="welcome_file" kind="video" label="Or upload the welcome video" />
        <div className="et-field">
          <label htmlFor="s-why">&quot;Why learn with me&quot; video (course library)</label>
          <input id="s-why" name="why_video" type="url" defaultValue={videos.whyLearn ?? ""} placeholder="YouTube or Vimeo link" />
        </div>
        <Uploader name="why_file" kind="video" label="Or upload the Why learn with me video" />
      </section>
      <section className="et-card et-card-pad et-cp-sec" style={{ display: "grid", gap: 14 }}>
        <h2>Program</h2>
        <div className="et-field">
          <label htmlFor="s-prog">Program name</label>
          <input id="s-prog" name="program_title" defaultValue={programTitle} maxLength={80} />
          <small>Shown as &quot;Program 1: …&quot; on the library and course pages.</small>
        </div>
      </section>
      <div>
        <Save />
      </div>
    </form>
  );
}
