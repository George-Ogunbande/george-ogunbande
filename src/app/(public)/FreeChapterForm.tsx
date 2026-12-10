"use client";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import { requestChapter, type ChapterState } from "./free-chapter-actions";

export function FreeChapterForm() {
  const [state, action] = useActionState<ChapterState, FormData>(requestChapter, null);
  if (state?.ok)
    return (
      <div className="gx-chapter-done">
        <CheckCircle2 size={22} />
        {state.url ? (
          <>
            <p>Thank you. Your chapter and growth checklist are ready.</p>
            <a href={state.url} target="_blank" rel="noopener noreferrer" className="gx-btn gx-btn-gold">
              Open the free chapter <ArrowUpRight size={15} />
            </a>
          </>
        ) : (
          <p>Thank you. George will email you the chapter and the growth checklist shortly.</p>
        )}
      </div>
    );
  return (
    <form action={action} className="gx-form">
      <div className="gx-form-row">
      <label>
        <span className="gx-form-label">First name <small>(optional)</small></span>
        <input name="first_name" autoComplete="given-name" placeholder="Your first name" maxLength={60} />
      </label>
      <label>
        Email address
        <input name="email" type="email" required autoComplete="email" placeholder="you@example.com" maxLength={200} />
      </label>
      </div>
      <label className="gx-check">
        <input type="checkbox" name="updates" />
        <span>
          Also send me George’s notes on business, branding and leadership.
          <small>Optional. Unsubscribe by emailing George at any time.</small>
        </span>
      </label>
      <label className="gx-hp" aria-hidden="true">
        Leave this empty
        <input name="company" tabIndex={-1} autoComplete="off" />
      </label>
      {state?.error && <p className="gx-form-err">{state.error}</p>}
      <div className="gx-form-foot">
        <Submit />
        <small className="gx-form-note">Your details stay private. No spam, ever.</small>
      </div>
    </form>
  );
}

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="gx-btn gx-btn-gold" disabled={pending}>
      {pending ? "Sending…" : <>Send me the chapter <ArrowUpRight size={16} /></>}
    </button>
  );
}
