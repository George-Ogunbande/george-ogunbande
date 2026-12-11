import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm, SubmitButton } from "@/components/dash/ActionForm";
import { Select } from "@/components/dash/Select";
import { BOOKING_FORMATS, BOOKING_TYPES } from "@/lib/booking";
import { pageContent } from "@/lib/site-content/server";
import { sendBookingRequest } from "./actions";

export async function generateMetadata(): Promise<Metadata> {
  const c = await pageContent("book");
  return { title: c.t("metaTitle"), description: c.t("metaDescription"), alternates: { canonical: "/book" } };
}


export default async function BookPage() {
  const c = await pageContent("book");
  return (
    <div className="et-mkt">
      <section className="et-mkt-hero is-tight">
        <h1>{c.t("title")}</h1>
        <p>{c.t("lead")}</p>
      </section>

      <div className="et-mkt-contact">
        <section className="et-card">
          <div className="et-card-head">
            <h2>{c.t("formTitle")}</h2>
          </div>
          <ActionForm action={sendBookingRequest} className="et-form et-card-pad">
            <div className="et-form-grid">
              <div className="et-field">
                <label htmlFor="b-name">Your name</label>
                <input id="b-name" name="name" required minLength={2} maxLength={100} autoComplete="name" />
              </div>
              <div className="et-field">
                <label htmlFor="b-email">Email</label>
                <input id="b-email" name="email" type="email" required maxLength={200} autoComplete="email" />
              </div>
              <div className="et-field">
                <label htmlFor="b-org">Organisation (optional)</label>
                <input id="b-org" name="organisation" maxLength={150} autoComplete="organization" />
              </div>
              <div className="et-field">
                <label htmlFor="b-type">What are you looking for?</label>
                <Select id="b-type" name="type" defaultValue={BOOKING_TYPES[0]}>
                  {BOOKING_TYPES.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </Select>
              </div>
              <div className="et-field">
                <label htmlFor="b-date">Event date (optional)</label>
                <input id="b-date" name="date" maxLength={100} placeholder="e.g. 14 March, or sometime in Q2" />
              </div>
              <div className="et-field">
                <label htmlFor="b-format">Format</label>
                <Select id="b-format" name="format" defaultValue={BOOKING_FORMATS[0]}>
                  {BOOKING_FORMATS.map((f) => (
                    <option key={f}>{f}</option>
                  ))}
                </Select>
              </div>
              <div className="et-field">
                <label htmlFor="b-location">Location (optional)</label>
                <input id="b-location" name="location" maxLength={150} placeholder="City, or the platform if virtual" />
              </div>
              <div className="et-field">
                <label htmlFor="b-audience">Expected audience (optional)</label>
                <input id="b-audience" name="audience" maxLength={60} placeholder="e.g. 150 founders" />
              </div>
              <div className="et-field et-field-wide">
                <label htmlFor="b-message">About the event or the need</label>
                <textarea id="b-message" name="message" rows={6} required minLength={20} maxLength={5000} />
              </div>
            </div>
            {/* Hidden from people; bots fill it in. */}
            <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="et-hp" />
            <div>
              <SubmitButton pendingLabel="Sending…">Send request</SubmitButton>
            </div>
          </ActionForm>
        </section>

        <aside className="et-mkt-channels">
          <section className="et-card et-card-pad">
            <b>{c.t("nextTitle")}</b>
            <ol>
              {c.i("steps").map((st, i) => (
                <li key={i}>
                  <b>{st.title}</b>
                  <small>{st.text}</small>
                </li>
              ))}
            </ol>
          </section>
          <Link href="/contact" className="et-card et-card-pad et-mkt-help-card">
            <div>
              <b>{c.t("askTitle")}</b>
              <small>{c.t("askText")}</small>
            </div>
          </Link>
        </aside>
      </div>
    </div>
  );
}
