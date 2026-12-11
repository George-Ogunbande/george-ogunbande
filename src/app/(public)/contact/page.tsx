import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Mail, MessageCircle, Mic } from "lucide-react";
import { ActionForm, SubmitButton } from "@/components/dash/ActionForm";
import { pageContent } from "@/lib/site-content/server";
import { getPlatformSettings, whatsappLink } from "@/lib/platform";
import { sendContactMessage } from "./actions";
import { Select } from "@/components/dash/Select";

export async function generateMetadata(): Promise<Metadata> {
  const c = await pageContent("contact");
  return { title: c.t("metaTitle"), description: c.t("metaDescription"), alternates: { canonical: "/contact" } };
}

export default async function ContactPage() {
  const c = await pageContent("contact");
  const topics = c.l("topics");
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
          <ActionForm action={sendContactMessage} className="et-form et-card-pad">
            <div className="et-form-grid">
              <div className="et-field">
                <label htmlFor="c-name">Your name</label>
                <input id="c-name" name="name" required minLength={2} maxLength={100} autoComplete="name" />
              </div>
              <div className="et-field">
                <label htmlFor="c-email">Email</label>
                <input id="c-email" name="email" type="email" required maxLength={200} autoComplete="email" />
              </div>
              <div className="et-field">
                <label htmlFor="c-topic">What&apos;s this about?</label>
                <Select id="c-topic" name="topic" defaultValue={topics[0]}>
                  {topics.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </Select>
              </div>
              <div className="et-field et-field-wide">
                <label htmlFor="c-message">Message</label>
                <textarea id="c-message" name="message" rows={6} required minLength={10} maxLength={5000} />
              </div>
            </div>
            {/* Hidden from people; bots fill it in. */}
            <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="et-hp" />
            <div>
              <SubmitButton pendingLabel="Sending…">Send message</SubmitButton>
            </div>
            <p className="et-muted" style={{ fontSize: 13, margin: 0 }}>
              Prefer email? Write to <a href="mailto:info@georgeogunbande.com">info@georgeogunbande.com</a>. Your details are only used to reply to you. See our{" "}
              <Link href="/privacy">Privacy Policy</Link>.
            </p>
          </ActionForm>
        </section>

        <aside className="et-mkt-channels">
          <Suspense fallback={<div className="et-skel" style={{ height: 140 }} />}>
            <Channels />
          </Suspense>
          <Link href="/book" className="et-card et-card-pad et-mkt-help-card">
            <Mic size={20} />
            <div>
              <b>{c.t("bookTitle")}</b>
              <small>{c.t("bookText")}</small>
            </div>
          </Link>
          <Link href="/help" className="et-card et-card-pad et-mkt-help-card">
            <BookOpen size={20} />
            <div>
              <b>{c.t("helpTitle")}</b>
              <small>{c.t("helpText")}</small>
            </div>
          </Link>
        </aside>
      </div>
    </div>
  );
}

// Email and WhatsApp from Admin > Settings > Platform.
async function Channels() {
  const s = await getPlatformSettings();
  const email = s.supportEmail || process.env.CONTACT_INBOX || "";
  return (
    <>
      {email && (
      <a href={`mailto:${email}`} className="et-card et-card-pad et-mkt-help-card">
        <Mail size={20} />
        <div>
          <b>Email</b>
          <small>{email}</small>
        </div>
      </a>
      )}
      {s.supportWhatsapp && (
        <a href={whatsappLink(s.supportWhatsapp)} target="_blank" rel="noopener noreferrer" className="et-card et-card-pad et-mkt-help-card">
          <MessageCircle size={20} />
          <div>
            <b>WhatsApp</b>
            <small>{s.supportWhatsapp}</small>
          </div>
        </a>
      )}
    </>
  );
}
