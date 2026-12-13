"use client";
import { useActionState, useState } from "react";
import { applyFoundingSpot } from "../funnel-actions";
import { INSTALL_BUSINESS_TYPES, INSTALL_LEAKS, REVENUE_BANDS } from "@/lib/client-engine";
import { track } from "@/lib/academy/track";

const money = (n: number) => `$${n.toLocaleString("en-CA")}`;

// "Money walking out the door": customers lost a month x average sale x 12. Illustrative only.
export function LostCalc({ t }: { t: { lost: string; sale: string; result: string; year: string; note: string } }) {
  const [lost, setLost] = useState(4);
  const [sale, setSale] = useState(800);
  return (
    <div className="ge-calc">
      <div>
        <label id="ge-lost">{t.lost}</label>
        <div className="ge-step">
          <button type="button" aria-label="Fewer customers" onClick={() => setLost(Math.max(1, lost - 1))}>
            −
          </button>
          <output aria-labelledby="ge-lost" aria-live="polite">
            {lost}
          </output>
          <button type="button" aria-label="More customers" onClick={() => setLost(Math.min(50, lost + 1))}>
            +
          </button>
        </div>
      </div>
      <div>
        <label id="ge-sale">{t.sale}</label>
        <div className="ge-step">
          <button type="button" aria-label="Lower sale" onClick={() => setSale(Math.max(100, sale - 100))}>
            −
          </button>
          <output aria-labelledby="ge-sale" aria-live="polite">
            {money(sale)}
          </output>
          <button type="button" aria-label="Higher sale" onClick={() => setSale(Math.min(10000, sale + 100))}>
            +
          </button>
        </div>
      </div>
      <div>
        <span className="ge-eyebrow is-muted" style={{ fontSize: 12 }}>
          {t.result}
        </span>
        <span className="ge-calc-total" aria-live="polite">
          {money(lost * sale * 12)} <span>{t.year}</span>
        </span>
        <small>{t.note}</small>
      </div>
    </div>
  );
}

// "Pick the one that sounds like you": one button per kind of business, its text below.
export function WhoTabs({ items, prefix, button }: { items: { label: string; text: string }[]; prefix: string; button: string }) {
  const [on, setOn] = useState(0);
  const cur = items[on] ?? items[0];
  if (!cur) return null;
  return (
    <>
      <div className="ge-chips">
        {items.map((it, i) => (
          <button key={it.label} type="button" className="ge-chip" aria-pressed={i === on} onClick={() => setOn(i)}>
            {it.label}
          </button>
        ))}
      </div>
      <div className="ge-who" aria-live="polite">
        <div>
          <span>
            {prefix} {cur.label}
          </span>
          <p>{cur.text}</p>
        </div>
        <a href="/leak-audit" className="ge-btn">
          {button}
        </a>
      </div>
    </>
  );
}

export function ApplyForm({ t }: { t: { title: string; consent: string; button: string; doneTitle: string; doneText: string } }) {
  const [state, action, pending] = useActionState(applyFoundingSpot, null);
  if (state?.ok) {
    return (
      <div className="ge-form" role="status">
        <h3>{t.doneTitle}</h3>
        <p className="ge-ok ge-dim">{t.doneText}</p>
      </div>
    );
  }
  return (
    <form
      className="ge-form"
      action={action}
      onSubmit={() => track("Lead", { content_name: "Client Engine Install application" })}
    >
      <h3>{t.title}</h3>
      <div className="ge-pair">
        <label className="ge-field">
          First name
          <input name="first" type="text" autoComplete="given-name" required />
        </label>
        <label className="ge-field">
          Email
          <input name="email" type="email" autoComplete="email" required />
        </label>
      </div>
      <div className="ge-pair">
        <label className="ge-field">
          Phone
          <input name="phone" type="tel" autoComplete="tel" />
        </label>
        <label className="ge-field">
          Business name and website
          <input name="biz" type="text" required />
        </label>
      </div>
      <div className="ge-pair">
        <label className="ge-field">
          What kind of business?
          <select name="type" defaultValue="" required>
            <option value="" disabled>
              Choose one
            </option>
            {INSTALL_BUSINESS_TYPES.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </label>
        <label className="ge-field">
          Monthly revenue (roughly)
          <select name="revenue" defaultValue="" required>
            <option value="" disabled>
              Choose one
            </option>
            {REVENUE_BANDS.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </label>
      </div>
      <fieldset className="ge-radios">
        <legend>Where are you losing the most customers?</legend>
        <div>
          {INSTALL_LEAKS.map((o, i) => (
            <label key={o}>
              <input type="radio" name="leak" value={o} defaultChecked={i === 0} />
              {o}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="ge-check">
        <input type="checkbox" name="consent" />
        {t.consent}
      </label>
      <div className="ge-hp" aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {state?.error && (
        <p className="ge-err" role="alert">
          {state.error}
        </p>
      )}
      <button type="submit" className="ge-pillbtn" disabled={pending}>
        {pending ? "Sending…" : t.button}
      </button>
      <p className="ge-faint" style={{ fontSize: 12 }}>
        Sent by George Ogunbande, Edmonton, AB · info@georgeogunbande.com. Unsubscribe any time.{" "}
        <a href="/privacy" style={{ color: "#b9c2c4" }}>
          Privacy Policy
        </a>
      </p>
    </form>
  );
}
