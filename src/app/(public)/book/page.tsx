import type { Metadata } from "next";
import Link from "next/link";
import { ActionForm, SubmitButton } from "@/components/dash/ActionForm";
import { Select } from "@/components/dash/Select";
import { BOOKING_FORMATS, BOOKING_TYPES } from "@/lib/booking";
import { getBrand } from "@/lib/brand";
import { sendBookingRequest } from "./actions";

// The name comes from Admin > Settings > Branding; the first word is used as the short name ("George").
const shortName = (name: string) => name.trim().split(/\s+/)[0] || name;

export async function generateMetadata(): Promise<Metadata> {
  const brand = await getBrand();
  return {
    title: `Book ${shortName(brand.name)}`,
    description: `Invite ${brand.name} to speak, lead a workshop, or support your business. Tell us about your event and we will reply within two working days.`,
    alternates: { canonical: "/book" },
  };
}

const steps = (who: string) => [
  ["Send your request", "Tell us what you have in mind. A few lines is enough."],
  ["We reply in two working days", `We confirm ${who}'s availability and ask any questions.`],
  ["A short call to shape it", "Together we agree the topic, format and logistics."],
];

export default async function BookPage() {
  const who = shortName((await getBrand()).name);
  return (
    <div className="et-mkt">
      <section className="et-mkt-hero is-tight">
        <h1>Book {who}</h1>
        <p>Keynotes, panels, workshops and consulting. Tell us about your event or your business and we will reply within two working days.</p>
      </section>

      <div className="et-mkt-contact">
        <section className="et-card">
          <div className="et-card-head">
            <h2>Tell us about your event</h2>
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
            <b>What happens next</b>
            <ol>
              {steps(who).map(([t, d]) => (
                <li key={t}>
                  <b>{t}</b>
                  <small>{d}</small>
                </li>
              ))}
            </ol>
          </section>
          <Link href="/contact" className="et-card et-card-pad et-mkt-help-card">
            <div>
              <b>Just have a question?</b>
              <small>Questions about a book, a course or a payment go through the contact page.</small>
            </div>
          </Link>
        </aside>
      </div>
    </div>
  );
}
