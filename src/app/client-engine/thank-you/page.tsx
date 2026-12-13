import type { Metadata } from "next";
import Link from "next/link";
import { Inter, Montserrat, Playfair_Display } from "next/font/google";
import { getCE } from "@/lib/data/workshop";
import { pageContent } from "@/lib/site-content/server";
import { VipOffer } from "./VipOffer";
import "./ty.css";

const head = Montserrat({ variable: "--ty-head", subsets: ["latin"], weight: ["700", "800"], preload: false });
const body = Inter({ variable: "--ty-body", subsets: ["latin"], weight: ["400", "500", "600", "700"], preload: false });
const serif = Playfair_Display({ variable: "--ty-serif", subsets: ["latin"], weight: ["600"], style: ["italic"], preload: false });

export const metadata: Metadata = {
  title: "You're in: Client Engine Workshop",
  robots: { index: false, follow: false },
};

// Google Calendar link for the workshop (2 hours from the start time set in Admin > Workshop).
function googleCalendar(startsAt: string, title: string) {
  const s = new Date(startsAt);
  const f = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const e = new Date(s.getTime() + 2 * 3_600_000);
  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${f(s)}/${f(e)}&details=${encodeURIComponent("Your Zoom link is in your inbox from info@georgeogunbande.com.")}`;
}

// Workshop thank-you page with the one-time VIP Pass offer ("Workshop thank-you + VIP Pass" artboard). Wording is in
// Admin > Website pages > Workshop thank-you.
export default async function ThankYouPage() {
  const [CE, c] = await Promise.all([getCE(), pageContent("workshopThanks")]);
  const when = [CE.date, CE.time && `${CE.time} MT`].filter(Boolean).join(" · ");
  return (
    <div className={`ty ${head.variable} ${body.variable} ${serif.variable}`}>
      <div className="ty-top">
        <Link href="/">
          <span className="ty-logo">GO</span>
          George Ogunbande
        </Link>
      </div>

      <section className="ty-hero">
        <span className="ty-tick" aria-hidden="true">
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M5 12l5 5L20 7" />
          </svg>
        </span>
        <h1>{c.t("title")}</h1>
        <p className="ty-when">
          {c.t("event")} · <b>{when || "Date to be announced"}</b> · {c.t("where")}
        </p>
        {CE.startsAt && (
          <div className="ty-cal">
            <a href={googleCalendar(CE.startsAt, c.t("event"))} target="_blank" rel="noopener noreferrer">
              Add to Google Calendar
            </a>
            <a href="/api/workshop/ics">Add to Apple or Outlook</a>
          </div>
        )}
        <div className="ty-steps">
          {c.i("steps").map((s) => (
            <div key={s.title}>
              <b>{s.title}</b>
              <span>{s.text}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="ty-offer-wrap">
        <VipOffer
          vipUrl={CE.vipUrl}
          t={{
            banner: c.t("banner"),
            vipTitle: c.t("vipTitle"),
            vipLead: c.t("vipLead"),
            vipItems: c.i("vipItems").map((i) => ({ title: i.title, text: i.text })),
            price: c.t("price"),
            priceNote: c.t("priceNote"),
            buy: c.t("buy"),
            skip: c.t("skip"),
            fine: c.t("fine"),
            skippedTitle: c.t("skippedTitle"),
            skippedText: c.t("skippedText"),
          }}
        />
      </section>

      <footer className="ty-foot">
        <span>© 2026 George Ogunbande · Edmonton, Alberta</span>
        <span>
          <Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link> · <Link href="/refund-policy">Refunds</Link>
        </span>
      </footer>
    </div>
  );
}
