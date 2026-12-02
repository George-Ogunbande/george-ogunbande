"use client";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import type { FormState } from "@/lib/form-state";
import { updateBookOrder } from "../actions";

// Status and tracking for one printed order, in its row on the orders page.
export function OrderForm({ id, fulfillment, tracking }: { id: string; fulfillment: string; tracking: string | null }) {
  const [state, action] = useActionState<FormState, FormData>(updateBookOrder, null);
  return (
    <form action={action} className="et-order-form">
      <input type="hidden" name="id" value={id} />
      <select name="fulfillment" defaultValue={fulfillment} className="et-input" aria-label="Order status">
        <option value="unfulfilled">To send</option>
        <option value="shipped">Sent</option>
        <option value="delivered">Delivered</option>
      </select>
      <input name="tracking" defaultValue={tracking ?? ""} className="et-input" placeholder="Courier and tracking number" maxLength={200} aria-label="Tracking" />
      <Save />
      {state?.error && <small className="et-order-msg is-err">{state.error}</small>}
      {state?.ok && <small className="et-order-msg">{state.ok}</small>}
    </form>
  );
}

function Save() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="et-btn et-btn-ghost et-btn-sm" disabled={pending}>
      {pending ? "Saving…" : "Save"}
    </button>
  );
}
