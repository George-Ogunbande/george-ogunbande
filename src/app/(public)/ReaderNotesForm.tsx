"use client";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { subscribeReader, type UpdatesState } from "./free-chapter-actions";

// "Already reading?" on the Small Money Big Brand page. A separate opt-in: buying the book never signs anyone up. The
// checkbox wording is saved with the consent record (reader-2026-12 in src/lib/brevo/consents.ts).
export function ReaderNotesForm() {
  const [state, action] = useActionState<UpdatesState, FormData>(subscribeReader, null);
  return (
    <section className="et-card">
      <div className="et-card-head">
        <h2>Already reading the book?</h2>
      </div>
      {state?.ok ? (
        <p className="et-card-pad" role="status">
          Thank you. You are on the list for George’s reader notes.
        </p>
      ) : (
        <form action={action} className="et-form et-card-pad">
          <p className="et-muted">Get three short emails from George to help you put one idea from the book to work.</p>
          <div className="et-reader-row">
            <div className="et-field">
              <label htmlFor="reader-name">First name (optional)</label>
              <input id="reader-name" name="first_name" autoComplete="given-name" maxLength={60} />
            </div>
            <div className="et-field">
              <label htmlFor="reader-email">Email address</label>
              <input id="reader-email" name="email" type="email" required autoComplete="email" maxLength={200} />
            </div>
          </div>
          <label className="et-check">
            <input type="checkbox" name="reader" required /> Send me George’s reader notes for Small Money Big Brand. I can unsubscribe anytime.
          </label>
          <label className="gx-hp" aria-hidden="true">
            Leave this empty
            <input name="company" tabIndex={-1} autoComplete="off" />
          </label>
          {state?.error && (
            <p className="et-flash et-flash-warn" role="alert">
              {state.error}
            </p>
          )}
          <Submit />
        </form>
      )}
    </section>
  );
}

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="et-btn et-btn-primary" style={{ alignSelf: "flex-start" }} disabled={pending}>
      {pending ? "Saving…" : "Send me the reader notes"}
    </button>
  );
}
