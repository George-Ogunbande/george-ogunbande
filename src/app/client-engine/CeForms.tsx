"use client";
import { useActionState, useState } from "react";
import { useFormStatus } from "react-dom";
import type { FormState } from "@/lib/form-state";
import { AVERAGE_SALES, BIGGEST_LEAKS, REVENUE_BANDS, WORKSHOP_BUSINESS_TYPES } from "@/lib/client-engine";
import { applyForInstall, registerForWorkshop } from "./actions";

function Submit({ children, pending, large }: { children: React.ReactNode; pending: string; large?: boolean }) {
  const { pending: busy } = useFormStatus();
  return (
    <button type="submit" className={`ce-btn${large ? " ce-btn-lg" : ""}${large ? " is-wide" : ""}`} disabled={busy}>
      {busy ? pending : children}
    </button>
  );
}

const Options = ({ list }: { list: readonly string[] }) => (
  <>
    {list.map((o) => (
      <option key={o}>{o}</option>
    ))}
  </>
);

// Opt-in form. On success the server action sends the visitor to the thank-you page.
export function RegisterForm() {
  const [state, action] = useActionState<FormState, FormData>(registerForWorkshop, null);
  return (
    <form action={action} className="ce-form">
      {state?.error && (
        <p className="ce-error" role="alert">
          {state.error}
        </p>
      )}
      <label>
        First name
        <input type="text" name="first" autoComplete="given-name" placeholder="Your first name" required minLength={2} maxLength={60} />
      </label>
      <label>
        Email
        <input type="email" name="email" autoComplete="email" placeholder="you@yourbusiness.com" required maxLength={200} />
      </label>
      <label>
        Mobile (for a text reminder)
        <input type="tel" name="phone" autoComplete="tel" placeholder="(780) 555-0123" maxLength={30} />
      </label>
      <label>
        What kind of business?
        <select name="biz">
          <Options list={WORKSHOP_BUSINESS_TYPES} />
        </select>
      </label>
      <label>
        Monthly revenue (roughly)
        <select name="revenue">
          <Options list={REVENUE_BANDS} />
        </select>
      </label>
      {/* Hidden from people; bots fill it in. */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="ce-hp" />
      <Submit pending="Saving your seat…" large>
        Save my free seat →
      </Submit>
      <div className="ce-form-note">No spam. The replay link goes to everyone who registers.</div>
    </form>
  );
}

// Application form. Shows a confirmation in place of the form once it is sent.
export function ApplyForm() {
  const [state, action] = useActionState<FormState, FormData>(applyForInstall, null);
  if (state?.ok) {
    return (
      <div className="ce-apply-form">
        <p className="ce-ok is-wide" role="status">
          {state.ok}
        </p>
      </div>
    );
  }
  return (
    <form action={action} className="ce-apply-form">
      {state?.error && (
        <p className="ce-error is-wide" role="alert">
          {state.error}
        </p>
      )}
      <label>
        Name
        <input type="text" name="name" autoComplete="name" placeholder="Your name" required minLength={2} maxLength={100} />
      </label>
      <label>
        Email
        <input type="email" name="email" autoComplete="email" placeholder="you@yourbusiness.com" required maxLength={200} />
      </label>
      <label>
        Business name + what you do
        <input type="text" name="biz" placeholder="e.g. Ace Roofing, residential roofs" required minLength={2} maxLength={200} />
      </label>
      <label>
        Average sale per customer
        <select name="avg">
          <Options list={AVERAGE_SALES} />
        </select>
      </label>
      <label>
        Monthly revenue
        <select name="revenue">
          <Options list={REVENUE_BANDS} />
        </select>
      </label>
      <label>
        Your biggest leak
        <select name="leak">
          <Options list={BIGGEST_LEAKS} />
        </select>
      </label>
      <label className="is-wide">
        If this works, what changes for you in 90 days?
        <textarea name="goal" rows={3} placeholder="One or two sentences" maxLength={1500} />
      </label>
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="ce-hp" />
      <Submit pending="Sending…" large>
        Send my application →
      </Submit>
      <div className="ce-form-note is-wide">We read every application and reply personally.</div>
    </form>
  );
}

const money = (n: number) => n.toLocaleString("en-CA");

// "What are lost customers costing you?" Two steppers and a receipt.
export function LostSalesCalculator() {
  const [slots, setSlots] = useState(4);
  const [price, setPrice] = useState(800);
  return (
    <div className="ce-calc">
      <div className="ce-calc-in">
        <div className="ce-eyebrow">The lost-sales calculator</div>
        <h2>What are lost customers costing you?</h2>
        <div className="ce-steppers">
          <div className="ce-stepper">
            <small>Customers lost a month</small>
            <div>
              <button type="button" aria-label="Fewer lost customers" onClick={() => setSlots((s) => Math.max(1, s - 1))}>
                −
              </button>
              <output>{slots}</output>
              <button type="button" aria-label="More lost customers" onClick={() => setSlots((s) => Math.min(50, s + 1))}>
                +
              </button>
            </div>
          </div>
          <div className="ce-stepper">
            <small>Average sale per customer</small>
            <div>
              <button type="button" aria-label="Lower average sale" onClick={() => setPrice((p) => Math.max(100, p - 100))}>
                −
              </button>
              <output>${money(price)}</output>
              <button type="button" aria-label="Higher average sale" onClick={() => setPrice((p) => Math.min(20000, p + 100))}>
                +
              </button>
            </div>
          </div>
        </div>
        <p className="ce-calc-note">Count missed calls, quotes that went cold and past customers who never came back.</p>
      </div>
      <div className="ce-receipt">
        <small>MONEY WALKING OUT THE DOOR</small>
        <div className="ce-receipt-row is-month">
          <span>Per month</span>
          <b aria-live="polite">${money(slots * price)}</b>
        </div>
        <div className="ce-receipt-row is-year">
          <span>Per year</span>
          <b>${money(slots * price * 12)}</b>
        </div>
        <a href="#form" className="ce-btn">
          Show me how to win it back →
        </a>
      </div>
    </div>
  );
}
