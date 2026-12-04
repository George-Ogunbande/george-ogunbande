"use client";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { CheckCircle2 } from "lucide-react";
import { subscribeUpdates, type UpdatesState } from "./free-chapter-actions";

// Footer signup for George's notes. One field, one button.
export function FooterSubscribe() {
  const [state, action] = useActionState<UpdatesState, FormData>(subscribeUpdates, null);
  if (state?.ok)
    return (
      <p className="gx-foot-sub-done">
        <CheckCircle2 size={18} /> You are on the list. Thank you.
      </p>
    );
  return (
    <form action={action} className="gx-foot-sub">
      <label className="gx-hp" aria-hidden="true">
        Leave this empty
        <input name="company" tabIndex={-1} autoComplete="off" />
      </label>
      <input name="email" type="email" required autoComplete="email" placeholder="Get George’s notes by email" aria-label="Email address" maxLength={200} />
      <Submit />
      {state?.error && <span className="gx-foot-sub-err">{state.error}</span>}
    </form>
  );
}

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending}>
      {pending ? "Sending…" : "Subscribe"}
    </button>
  );
}
