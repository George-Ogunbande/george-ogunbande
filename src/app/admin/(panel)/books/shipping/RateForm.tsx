"use client";
import { useActionState, useTransition } from "react";
import { useFormStatus } from "react-dom";
import { Trash2 } from "lucide-react";
import type { FormState } from "@/lib/form-state";
import { deleteShippingRate, saveShippingRate } from "../actions";

// Add a delivery fee, or change one by saving the same country again.
export function RateForm({ countries }: { countries: string[] }) {
  const [state, action] = useActionState<FormState, FormData>(saveShippingRate, null);
  return (
    <form action={action} className="et-rate-form">
      <div className="et-field">
        <label htmlFor="rate-country">Country</label>
        <select id="rate-country" name="country" defaultValue="Nigeria">
          {countries.map((c) => (
            <option key={c}>{c}</option>
          ))}
          <option value="*">Everywhere else</option>
        </select>
      </div>
      <div className="et-field">
        <label htmlFor="rate-fee">Delivery fee per order (CAD)</label>
        <div className="et-cp-affix">
          <span>$</span>
          <input id="rate-fee" name="fee" inputMode="decimal" placeholder="3000" required />
        </div>
      </div>
      <Save />
      {state?.error && <p className="et-flash et-flash-err">{state.error}</p>}
      {state?.ok && <p className="et-flash et-flash-ok">{state.ok}</p>}
    </form>
  );
}

function Save() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="et-btn et-btn-primary" disabled={pending}>
      {pending ? "Saving…" : "Save fee"}
    </button>
  );
}

export function RemoveRate({ id, label }: { id: string; label: string }) {
  const [pending, start] = useTransition();
  return (
    <button type="button" className="et-icon-btn" disabled={pending} onClick={() => start(() => deleteShippingRate(id))} aria-label={`Remove the fee for ${label}`} data-tip="Remove">
      <Trash2 size={15} />
    </button>
  );
}
