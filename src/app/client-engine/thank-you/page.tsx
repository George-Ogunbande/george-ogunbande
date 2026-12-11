import type { Metadata } from "next";
import Link from "next/link";
import { getCE } from "@/lib/data/workshop";
import { CeFoot, CeMark } from "../CeParts";

export const metadata: Metadata = {
  title: "You're in: Client Engine Workshop",
  robots: { index: false, follow: false },
};

const VIP = [
  ["Keep the recording + slides forever", "$97", "Free replay disappears after 72 hours. Yours stays, so you can rewatch every time you add a new piece.", true],
  ["VIP hot seat with George", "$297", "A 30-minute VIP-only live call right after the workshop. Bring your numbers and your follow-up setup; I review as many businesses as time allows.", true],
  ["The Client Engine Script Kit", "$97", "Copy-paste messages: missed-call text-back, 4-step quote follow-up, a 3-message win-back and replies that turn \"how much?\" into a booked call.", false],
  ["Small Money Big Brand ebook", "$20", "George's book on turning a small budget into a brand customers choose.", false],
] as const;

export default async function ThankYouPage() {
  const CE = await getCE();
  const when = [CE.date, CE.time && `${CE.time} MT`].filter(Boolean).join(" at ");
  return (
    <>
      <div className="ce-wrap ce-top" style={{ gap: 16 }}>
        <CeMark />
        <div className="ce-progress">
          <div>
            <span>Step 1: Seat saved ✓</span>
            <span>Step 2: Go VIP</span>
          </div>
          <div className="ce-bar">
            <i />
          </div>
        </div>
      </div>

      <div className="ce-wrap ce-hero ce-thanks" style={{ alignItems: "center", paddingTop: 48, paddingBottom: 64 }}>
        <div className="ce-hero-copy" style={{ gap: 20 }}>
          <div className="ce-confirm">
            <span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1a1205" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M5 12l5 5L20 7" />
              </svg>
            </span>
            Registration confirmed
          </div>
          <h1>
            You&apos;re in. <span>Your seat is saved.</span>
          </h1>
          <p className="ce-lead" style={{ maxWidth: "32em" }}>
            Your Zoom link is on its way to your inbox. Before you go, one quick question: do you want the system <b>applied to your own business</b>?
          </p>
          <a href="#vip" className="ce-btn" style={{ alignSelf: "flex-start" }}>
            See the VIP upgrade ↓
          </a>
        </div>
        <div className="ce-video">
          <div>
            <svg width="34" height="34" viewBox="0 0 24 24" fill="#1a1205" aria-hidden="true">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
          <b>A quick welcome from George</b>
          <span className="ce-mono" style={{ fontSize: 12 }}>
            Welcome video coming soon
          </span>
        </div>
      </div>

      <div id="vip" className="ce-vip">
        <div className="ce-wrap">
          <div className="ce-vip-badges">
            <span>VIP Pass</span>
            <span>Only offered on this page</span>
          </div>
          <h2>
            Free gets you the workshop. <span>VIP gets you the results.</span>
          </h2>
          <div className="ce-vip-body">
            <div className="ce-vip-items">
              {VIP.map(([title, price, desc, filled], i) => (
                <div key={title} className={`ce-vip-item${filled ? " is-filled" : ""}`}>
                  <small>0{i + 1}</small>
                  <div>
                    <div>
                      <b>{title}</b>
                      <em>{price}</em>
                    </div>
                    <p>{desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="ce-pass">
              <small>CLIENT ENGINE VIP PASS</small>
              <div className="ce-pass-value">
                <span>Total value</span>
                <s>$511</s>
              </div>
              <div className="ce-price">
                <b>$37</b>
                <span>CAD · one time</span>
              </div>
              <p>Less than a tank of gas. One saved customer pays for it many times over.</p>
              <a href={CE.vipUrl} className="ce-btn ce-btn-lg">
                Yes, upgrade me to VIP →
              </a>
              <a href="#steps" className="ce-skip">
                No thanks, I&apos;ll take the free seat only
              </a>
              <div className="ce-fine">
                Bonus: your $37 is credited toward any Client Engine program you join within 48 hours of the workshop.
                <br />
                Secure card checkout · <Link href="/refund-policy">Refund policy</Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div id="steps" className="ce-wrap ce-steps">
        <div className="ce-eyebrow">Before the workshop</div>
        <h2>Three things to do now.</h2>
        <div className="ce-grid">
          <div className="ce-step">
            <small>STEP 01</small>
            <h3>Find the email</h3>
            <p>Look for &quot;Your Client Engine seat&quot; in your inbox. Not there in 5 minutes? Check Promotions or Spam and move it to your inbox.</p>
          </div>
          <div className="ce-step">
            <small>STEP 02</small>
            <h3>Block the time</h3>
            <p>{when ? `${when}. ` : "We will email the date and time. "}Live attendees get a bonus that&apos;s only shared on the call.</p>
            {CE.calendarUrl && (
              <a href={CE.calendarUrl} className="ce-btn ce-btn-line">
                Add to my calendar
              </a>
            )}
          </div>
          <div className="ce-step">
            <small>STEP 03</small>
            <h3>Bring two numbers</h3>
            <p>Roughly how many customers you lost last month (missed calls, cold quotes, no repeat), and your average sale. We&apos;ll find your leak together, live.</p>
          </div>
        </div>
      </div>
      <CeFoot />
    </>
  );
}
