"use client";

import { useActionState, useSyncExternalStore } from "react";
import { ArrowUpRight } from "lucide-react";
import { submitApplication } from "./funnel-actions";
import { APP_BUSINESS_TYPES, APP_CUSTOMER_VALUE, APP_ENQUIRIES, APP_READY, APP_REVENUE, type ApplicationKind } from "@/lib/client-engine";
import { track } from "@/lib/academy/track";

// Answers of a finished scorecard in this browser (see scorecard/Scorecard.tsx), sent with the application.
function savedAnswers(): string {
  try {
    const v = JSON.parse(localStorage.getItem("ge-scorecard") || "null") as { answers?: (number | null)[] } | null;
    return v?.answers?.length === 12 && v.answers.every((a) => a === 0 || a === 1 || a === 2) ? v.answers.join(",") : "";
  } catch {
    return "";
  }
}
const noop = () => () => {};

const actions = {
  breakthrough: submitApplication.bind(null, "breakthrough"),
  accelerator: submitApplication.bind(null, "accelerator"),
};

function Choice({ name, label, options }: { name: string; label: string; options: readonly string[] }) {
  return (
    <label className="gx-app-field">
      {label}
      <select name={name} defaultValue="" required>
        <option value="" disabled>
          Select one
        </option>
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}

// The Breakthrough / Accelerator application. It emails George; qualified applicants get a FlatPurse Flow booking link.
export function ApplicationForm({ kind, t }: { kind: ApplicationKind; t: { title: string; note: string; button: string; doneTitle: string; doneText: string } }) {
  const [state, action, pending] = useActionState(actions[kind], null);
  const answers = useSyncExternalStore(noop, savedAnswers, () => "");
  if (state?.ok) {
    return (
      <div className="gx-app-form" role="status">
        <h3>{t.doneTitle}</h3>
        <p className="gx-app-note">{t.doneText}</p>
      </div>
    );
  }
  return (
    <form className="gx-app-form" action={action} onSubmit={() => track("Lead", { content_name: `${kind} application` })}>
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
      <label className="gx-app-field">
        Business name and website
        <input name="biz" type="text" required />
      </label>
      <div className="gx-app-pair">
        <Choice name="type" label="Business type" options={APP_BUSINESS_TYPES} />
        <Choice name="revenue" label="Monthly revenue (CAD)" options={APP_REVENUE} />
      </div>
      <div className="gx-app-pair">
        <Choice name="value" label="Average customer value" options={APP_CUSTOMER_VALUE} />
        <Choice name="enquiries" label="Monthly enquiries" options={APP_ENQUIRIES} />
      </div>
      <label className="gx-app-field">
        Biggest customer growth challenge
        <textarea name="challenge" rows={4} required />
      </label>
      <Choice name="ready" label="Ready to invest if the solution fits?" options={APP_READY} />
      <input type="hidden" name="scorecard" value={answers} />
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
