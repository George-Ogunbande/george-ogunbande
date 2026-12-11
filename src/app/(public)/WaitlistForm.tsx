"use client";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { CheckCircle2 } from "lucide-react";
import { joinWaitlist, type WaitlistState } from "./waitlist-actions";
import { track } from "@/lib/academy/track";

// Email-only waitlist form for a book or a coming-soon course. `list` names what they're waiting for.
export function WaitlistForm({ list, button = "Join the waitlist", done = "You're on the list. We'll email you as soon as it's ready.", compact = false }: { list: string; button?: string; done?: string; compact?: boolean }) {
  const [state, action] = useActionState<WaitlistState, FormData>(async (prev, fd) => {
    const res = await joinWaitlist(prev, fd);
    if (res?.ok) track("Lead", { content_name: list });
    return res;
  }, null);
  if (state?.ok)
    return (
      <p className="gx-wait-done" role="status">
        <CheckCircle2 size={18} aria-hidden="true" /> {done}
      </p>
    );
  return (
    <form action={action} className={`gx-wait${compact ? " is-compact" : ""}`}>
      <input type="hidden" name="list" value={list} />
      <div className="gx-wait-row">
        <label className="gx-sr" htmlFor={`wait-${list}`}>
          Email address
        </label>
        <input id={`wait-${list}`} name="email" type="email" required autoComplete="email" placeholder="you@example.com" maxLength={200} />
        <Submit label={button} />
      </div>
      {!compact && (
        <label className="gx-check">
          <input type="checkbox" name="updates" />
          <span>Also email me George&apos;s notes on getting and keeping clients. Unsubscribe anytime.</span>
        </label>
      )}
      <label className="gx-hp" aria-hidden="true">
        Leave this empty
        <input name="company" tabIndex={-1} autoComplete="off" />
      </label>
      {state?.error && <p className="gx-form-err">{state.error}</p>}
    </form>
  );
}

function Submit({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="gx-btn gx-btn-navy" disabled={pending}>
      {pending ? "Saving…" : label}
    </button>
  );
}
