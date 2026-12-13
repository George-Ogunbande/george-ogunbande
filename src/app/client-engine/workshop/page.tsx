import type { Metadata } from "next";
import { getCE } from "@/lib/data/workshop";
import { JsonLd, onlineEvent } from "@/lib/seo";
import { Check, CeFoot, CeMark, Shield } from "../CeParts";
import { LostSalesCalculator, RegisterForm } from "../CeForms";

export const metadata: Metadata = {
  title: "The Client Engine: Free Live Workshop for Small Business Owners",
  description: "A free 2-hour live workshop for owner-run small businesses. Answer every lead, follow up every quote and bring past customers back, with AI doing the chasing.",
  alternates: { canonical: "/client-engine/workshop" },
};

const FAQ = [
  ["Is the workshop really free?", "Yes. You'll get the full system in 2 hours. At the end I'll share how to work with me if you want it installed in your business, with no pressure."],
  ["Is this for my kind of business?", "If customers call, book or ask you for a quote, it fits. It works best when one customer is worth $300 or more: contractors, home services, clinics, cleaners, coaches and studios."],
  ["Do I need to be good with tech?", "No. If you can send a text, you can run the Client Engine. I'll show you the simple version first, and the AI parts are set up for you."],
  ["What if I can't make it live?", "Register anyway. Everyone who signs up gets the replay for 72 hours. Live attendees get a bonus only shared on the call."],
];

export default async function ClientEnginePage() {
  const CE = await getCE();
  const WHEN = [CE.date || "Date to be announced", CE.time && `${CE.time} MT`, "2 hours"].filter(Boolean) as string[];
  return (
    <>
      {CE.startsAt && (
        <JsonLd
          data={onlineEvent({
            name: "The Client Engine: free live workshop",
            description: String(metadata.description),
            startsAt: CE.startsAt,
            minutes: 120,
            path: "/client-engine/workshop",
            image: "/client-engine/workshop/opengraph-image",
          })}
        />
      )}
      <div className="ce-wrap ce-top">
        <CeMark />
        <a href="#form" className="ce-btn ce-btn-dark">
          Save my free seat
        </a>
      </div>

      <div className="ce-wrap ce-hero">
        <div className="ce-hero-copy">
          <div className="ce-pill" style={{ alignSelf: "flex-start" }}>
            <i />
            Free 2-hour live workshop · For owner-run small businesses
          </div>
          <h1>
            Costs are up. <span className="ce-hl">Your customers should be too.</span>
          </h1>
          <p className="ce-lead">
            You can&apos;t control inflation, taxes or fuel. You can control your sales. The <b>Client Engine</b> is a simple system that answers every lead, follows up every quote and brings past customers back, with AI doing the chasing while you do the work.
          </p>
          <div className="ce-checks">
            {["Answer every lead in minutes, even when you're on a job", "Turn \"let me think about it\" into signed jobs", "Find the money already sitting in your customer list"].map((t) => (
              <div key={t}>
                <Check />
                {t}
              </div>
            ))}
          </div>
          <div className="ce-host">
            <img src="/author/george-portrait.jpg" alt="George Ogunbande" />
            <div>
              Hosted by <b>George Ogunbande</b>
              <br />
              Author of <i>Small Money Big Brand</i> · Builder of AI client systems for small businesses
            </div>
          </div>
        </div>

        <div id="form" className="ce-card-dark">
          <div className="ce-kicker">Live on Zoom · 100% free</div>
          <h2>Save your free seat</h2>
          <div className="ce-chips">
            {WHEN.map((w) => (
              <span key={w}>{w}</span>
            ))}
          </div>
          <RegisterForm dated={!!CE.date} />
        </div>
      </div>

      <div className="ce-band">
        {["Contractors & trades", "Home services", "Clinics & med spas", "Cleaning companies", "Coaches & consultants", "Studios & salons"].map((t, i) => (
          <span key={t}>
            {i > 0 && <em>◆ </em>}
            {t}
          </span>
        ))}
      </div>

      <div className="ce-wrap ce-sec">
        <div className="ce-eyebrow">Sound familiar?</div>
        <h2 className="ce-h2" style={{ maxWidth: "18em" }}>
          Three leaks are quietly draining your sales.
        </h2>
        <div className="ce-grid" style={{ marginTop: 40 }}>
          <div className="ce-pain">
            <div className="ce-bubble">Missed call · (780) 555-0148</div>
            <h3>The missed call</h3>
            <p>You were busy with a customer. They called the next business on Google.</p>
          </div>
          <div className="ce-pain">
            <div className="ce-bubble">Thanks! Let me think about it and get back to you</div>
            <h3>The cold quote</h3>
            <p>Nobody followed up, so they went with whoever did.</p>
          </div>
          <div className="ce-pain">
            <div className="ce-bubble is-empty">(no new messages)</div>
            <h3>The forgotten customer</h3>
            <p>They loved your work last year. You never asked them back, or for a referral.</p>
          </div>
        </div>
      </div>

      <div className="ce-wrap" style={{ paddingTop: 40, paddingBottom: 96 }}>
        <LostSalesCalculator />
      </div>

      <div className="ce-light">
        <div className="ce-wrap">
          <div className="ce-eyebrow">The program</div>
          <h2 className="ce-h2">Meet the Client Engine.</h2>
          <p className="ce-lead" style={{ marginTop: 16, fontSize: 19, maxWidth: "38em" }}>
            Henry Ford didn&apos;t build cars faster by working harder. He built a line that kept moving without him. The Client Engine does the same for your sales, in three parts.
          </p>
          <div className="ce-grid" style={{ marginTop: 44 }}>
            <div className="ce-part">
              <small>01</small>
              <h3>Fill</h3>
              <p>Every call, form and DM answered in minutes, and every quote followed up until you get a yes or a no.</p>
            </div>
            <div className="ce-part">
              <small>02</small>
              <h3>Keep</h3>
              <p>Win-back messages, repeat-business reminders and referral asks, so the customers you already earned keep paying you.</p>
            </div>
            <div className="ce-part is-dark">
              <small>03</small>
              <h3>Free</h3>
              <p>AI that answers, reminds and follows up while you&apos;re on the job, so you stop doing admin at 10 p.m.</p>
            </div>
          </div>
        </div>
      </div>

      <div className="ce-wrap ce-agenda">
        <div className="ce-agenda-head">
          <div className="ce-eyebrow">In the free workshop</div>
          <h2 className="ce-h2">What you&apos;ll walk away with in 2 hours.</h2>
          <a href="#form" className="ce-btn">
            Save my free seat →
          </a>
        </div>
        <div className="ce-agenda-list">
          {[
            ["Find your leak", "Work out what missed calls, cold quotes and forgotten customers cost you, and which leak to fix first."],
            ["Answer every lead in 5 minutes", "The missed-call text-back and AI replies that reach a lead before your competitor does."],
            ["Follow up until they decide", "The 4-message quote follow-up that turns \"let me think about it\" into a signed job."],
            ["Money already in your list", "One message you can send this week to past customers, for repeat work and referrals."],
          ].map(([t, d], i) => (
            <div key={t}>
              <span>0{i + 1}</span>
              <div>
                <b>{t}</b>
                <p>{d}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="ce-wrap ce-about">
        <img src="/author/george-office.webp" alt="George Ogunbande at work" loading="lazy" />
        <div className="ce-about-copy">
          <div className="ce-eyebrow">Your host</div>
          <h2>Hey, I&apos;m George.</h2>
          <p>
            I build client systems for owner-run small businesses. I wrote <i>Small Money Big Brand</i>, and I build the AI tools that help small businesses answer, book and follow up with every customer. The Client Engine is what I install for owners who are great at the work and tired of chasing sales.
          </p>
          <div className="ce-tags">
            {["Client systems builder", "Author, Small Money Big Brand", "Edmonton, Alberta"].map((t) => (
              <span key={t} className="ce-tag">
                {t}
              </span>
            ))}
          </div>
          {CE.testimonial && <div className="ce-quote">{CE.testimonial}</div>}
        </div>
      </div>

      {CE.guarantee && (
        <div className="ce-wrap">
          <div className="ce-guarantee">
            <div className="ce-guarantee-icon">
              <Shield />
            </div>
            <div>
              <h3>The Client Engine Install guarantee</h3>
              <p>When we install the Client Engine in your business: {CE.guarantee}, or we keep working with you free until you get it. You show up and run the system; we handle the setup.</p>
            </div>
          </div>
        </div>
      )}

      <div className="ce-faq">
        <h2>Questions</h2>
        <div className="ce-faq-list">
          {FAQ.map(([q, a]) => (
            <div key={q}>
              <b>{q}</b>
              <p>{a}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="ce-final">
        <h2>
          Don&apos;t be that business that pays for leads and <span>lets them go cold.</span>
        </h2>
        <a href="#form" className="ce-btn">
          Save my free seat →
        </a>
        <div className="ce-mono">{[CE.date || "Date to be announced", CE.time && `${CE.time} MT`, "Live on Zoom"].filter(Boolean).join(" · ")}</div>
      </div>
      <CeFoot />
    </>
  );
}
