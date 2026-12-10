import type { Metadata } from "next";
import { getCE } from "@/lib/data/workshop";
import { CeFoot, CeMark, Shield } from "../CeParts";
import { ApplyForm } from "../CeForms";

export const metadata: Metadata = {
  title: "Client Engine Install: Founding Client Application",
  robots: { index: false, follow: false },
};

const INSTALL = [
  ["01 · FILL", "Speed-to-lead", "Missed-call text-back and AI replies on your calls, forms and DMs, so every lead hears from you in minutes.", false],
  ["01 · FILL", "Quote follow-up", "A 4-message sequence that runs on every quote until you get a yes or a no. No more cold quotes.", false],
  ["02 · KEEP", "Win-back + referrals", "A campaign to your past customers in the first 2 weeks, then repeat-work reminders and referral and review asks.", false],
  ["03 · FREE", "AI on autopilot", "Reminders, replies and follow-ups handed to simple AI, so admin stops eating your evenings.", true],
] as const;

const DAYS = [
  ["WEEKS 1–2", "Leak audit + win-back", "Find your biggest leak and send your first win-back campaign, for early revenue."],
  ["WEEKS 3–6", "Fill", "Speed-to-lead and quote follow-up, live on every channel."],
  ["WEEKS 7–10", "Keep", "Repeat-work reminders, referrals and reviews."],
  ["WEEKS 11–12", "Free", "Hand it to AI, review the numbers, and plan your next 90 days."],
] as const;

export default async function OfferPage() {
  const CE = await getCE();
  return (
    <>
      <div className="ce-scarcity">Founding client program · 5 spots{CE.deadline ? ` · Applications close ${CE.deadline}` : ""}</div>

      <div className="ce-wrap ce-top">
        <CeMark />
        <a href="#apply" className="ce-btn ce-btn-dark">
          Apply for a spot
        </a>
      </div>

      <div className="ce-wrap ce-offer-hero">
        <div className="ce-pill">For workshop attendees · Done with you</div>
        <h1>
          You&apos;ve seen the system. <span className="ce-hl">Now let&apos;s install it in your business.</span>
        </h1>
        <p className="ce-lead">
          The <b>Client Engine Install</b> is 90 days where we build the whole system with you: every lead answered, every quote followed up, and your past customers brought back. You do the work you&apos;re good at. The engine handles the chasing.
        </p>
        <a href="#apply" className="ce-btn ce-btn-lg">
          Apply for a founding spot →
        </a>
      </div>

      <div className="ce-light">
        <div className="ce-wrap">
          <div className="ce-eyebrow">What we install</div>
          <h2 className="ce-install-title">Not another course. A working system, set up with you.</h2>
          <div className="ce-grid-s">
            {INSTALL.map(([tag, title, desc, dark]) => (
              <div key={title} className={`ce-part is-sm${dark ? " is-dark" : ""}`}>
                <small>{tag}</small>
                <h3>{title}</h3>
                <p>{desc}</p>
              </div>
            ))}
          </div>
          <div className="ce-grid-s" style={{ marginTop: 18 }}>
            {[
              ["Bi-weekly 1:1 calls", "With George, on your numbers and your setup."],
              ["Messages written for you", "In your voice, for your industry, ready to send."],
              ["Full course + Script Kit", "Everything in Client Engine Coaching is included."],
            ].map(([t, d]) => (
              <div key={t} className="ce-extra">
                <b>{t}</b>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="ce-wrap ce-days">
        <div className="ce-eyebrow">Your 90 days</div>
        <h2>Money first. Then the machine.</h2>
        <div className="ce-days-grid">
          {DAYS.map(([when, title, desc], i) => (
            <div key={title} className={`ce-day${i === 0 ? " is-first" : ""}`}>
              <small>{when}</small>
              <b>{title}</b>
              <p>{desc}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="ce-wrap">
        <div className="ce-deal">
          <div className="ce-deal-copy">
            <div className="ce-eyebrow">Founding client price · 5 spots</div>
            <h2>Why it&apos;s this low</h2>
            <p>I&apos;m taking 5 businesses at a founding price. In return, you agree to share your before-and-after numbers and a short testimonial if it works. After these 5 spots, the price goes up.</p>
            <div className="ce-deal-note">
              <b>VIP?</b> Your $37 VIP Pass is credited toward your Install.
            </div>
          </div>
          <div className="ce-install">
            <small>CLIENT ENGINE INSTALL · 90 DAYS</small>
            <div className="ce-price">
              <b>$1,800</b>
              <s>$3,500</s>
            </div>
            <p>CAD · or 2 payments of $950</p>
            <a href="#apply" className="ce-btn ce-btn-lg">
              Apply for a spot →
            </a>
            <p className="ce-fine">Apply first. If it&apos;s a fit, we&apos;ll confirm on a 20-minute call.</p>
          </div>
        </div>
      </div>

      {CE.guarantee && (
        <div className="ce-wrap">
          <div className="ce-guarantee" style={{ marginBottom: 88 }}>
            <div className="ce-guarantee-icon">
              <Shield />
            </div>
            <div>
              <h3>The Install guarantee</h3>
              <p>{CE.guarantee}, or we keep working with you free until you get it. You run the system; we handle the setup.</p>
            </div>
          </div>
        </div>
      )}

      <div className="ce-wrap ce-fit">
        <div>
          <h3>This is for you if…</h3>
          <div className="ce-fit-list">
            <div>→ One customer is worth $300 or more to your business</div>
            <div>→ You already get leads, but too many slip through</div>
            <div>→ You have past customers you haven&apos;t contacted in months</div>
            <div>→ You can give it about 2 hours a week for 90 days</div>
          </div>
        </div>
        <div>
          <h3>It&apos;s not for you if…</h3>
          <div className="ce-fit-list">
            <div>→ You haven&apos;t made your first sale yet</div>
            <div>→ You want a magic ad, not a system</div>
            <div>→ You won&apos;t reply to the leads it brings back</div>
          </div>
        </div>
      </div>

      <div id="apply" className="ce-apply">
        <div className="ce-wrap">
          <div className="ce-apply-copy">
            <div className="ce-eyebrow">Apply · 2 minutes</div>
            <h2>Claim one of 5 founding spots.</h2>
            <p>Tell me about your business. If it&apos;s a fit, you&apos;ll get a link to book a 20-minute call with me. If it&apos;s not, I&apos;ll tell you, and point you to what will help.</p>
            <div className="ce-host">
              <img src="/author/george-portrait.jpg" alt="George Ogunbande" />
              <div>
                I read every application myself.
                <br />
                <b>George</b>
              </div>
            </div>
          </div>
          <ApplyForm />
        </div>
      </div>

      <div className="ce-wrap">
        <div className="ce-downsell">
          <div>
            <div className="ce-eyebrow">Not ready for done-with-you?</div>
            <h2>Client Engine Coaching</h2>
            <p>Build it yourself: the 5-Day Client Engine course, 4 weekly live group calls, the Script Kit and 2 bonuses. Includes a salon &amp; barber module.</p>
          </div>
          <div>
            <div className="ce-price">
              <b>$497</b>
              <s>$697</s>
            </div>
            <small>CAD · VIPs pay $460 · 48 hours only</small>
            <a href={CE.coachingUrl} className="ce-btn ce-btn-line" style={{ padding: "14px 20px" }}>
              Join Client Engine Coaching
            </a>
          </div>
        </div>
      </div>
      <CeFoot />
    </>
  );
}
