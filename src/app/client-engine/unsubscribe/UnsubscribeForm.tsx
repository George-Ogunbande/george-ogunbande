"use client";
import { useActionState } from "react";
import type { FormState } from "@/lib/form-state";
import { unsubscribeFromWorkshop } from "./actions";

export function UnsubscribeForm({ id }: { id: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(unsubscribeFromWorkshop, null);
  if (state?.ok) return <p>{state.ok}</p>;
  return (
    <form action={action}>
      <input type="hidden" name="c" value={id} />
      {state?.error && <p role="alert">{state.error}</p>}
      <button type="submit" className="ce-btn" disabled={pending}>
        {pending ? "Unsubscribing..." : "Yes, unsubscribe me"}
      </button>
    </form>
  );
}
