"use client";

import { useActionState } from "react";
import { ArrowUpRight } from "lucide-react";
import { submitSpeakingEnquiry } from "../funnel-actions";

export function SpeakingForm({ t }: { t: { title: string; button: string; note: string; doneTitle: string; doneText: string } }) {
  const [state, action, pending] = useActionState(submitSpeakingEnquiry, null);
  if (state?.ok) {
    return (
      <div className="gx-app-form" role="status">
        <h3>{t.doneTitle}</h3>
        <p className="gx-app-note">{t.doneText}</p>
      </div>
    );
  }
  return (
    <form className="gx-app-form" action={action}>
      <h3>{t.title}</h3>
      <div className="gx-app-pair">
        <label className="gx-app-field">
          Name
          <input name="name" type="text" autoComplete="name" required />
        </label>
        <label className="gx-app-field">
          Email
          <input name="email" type="email" autoComplete="email" required />
        </label>
      </div>
      <div className="gx-app-pair">
        <label className="gx-app-field">
          Organization
          <input name="org" type="text" autoComplete="organization" required />
        </label>
        <label className="gx-app-field">
          Event date
          <input name="date" type="date" />
        </label>
      </div>
      <label className="gx-app-field">
        Audience and event goals
        <textarea name="goals" rows={4} required />
      </label>
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="gx-hp" aria-hidden="true" />
      {state?.error && (
        <p className="gx-app-error" role="alert">
          {state.error}
        </p>
      )}
      <button type="submit" className="gx-btn gx-btn-navy" disabled={pending}>
        {pending ? "Sending..." : t.button} <ArrowUpRight size={15} />
      </button>
      <p className="gx-app-note">{t.note}</p>
    </form>
  );
}
