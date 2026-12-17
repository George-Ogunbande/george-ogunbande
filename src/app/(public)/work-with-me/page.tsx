import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Compass, Layers, Mail, Mic, TrendingUp, Users } from "lucide-react";
import { Rich } from "@/components/Rich";
import { pageContent } from "@/lib/site-content/server";
import { PageHero } from "../PageBits";
import { mail } from "../content";
import { SpeakingForm } from "./SpeakingForm";

export async function generateMetadata(): Promise<Metadata> {
  const c = await pageContent("workWithMe");
  return { title: { absolute: c.t("metaTitle") }, description: c.t("metaDescription"), alternates: { canonical: "/work-with-me" } };
}

const go = (href: string) => (href.startsWith("#") || href.startsWith("/") ? href : "/");

// Ways to work with George: speaking, advisory and the Client Engine. Event calls are booked through FlatPurse Flow.
export default async function WorkWithMePage() {
  const c = await pageContent("workWithMe");
  const flowUrl = c.t("flowUrl").trim();
  const speakHref = flowUrl || "#event";
  return (
    <div className="gx-home gx-app-page">
      <PageHero
        eyebrow={c.t("heroEyebrow")}
        title={<Rich text={c.t("heroTitle")} />}
        lead={<Rich text={c.t("heroLead")} />}
        actions={
          <>
            <a href={speakHref} className="gx-btn gx-btn-gold" {...(flowUrl ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
              {c.t("heroCta1")} <ArrowUpRight size={15} />
            </a>
            <a href={mail("Consulting engagement")} className="gx-btn gx-ab-ghost">
              {c.t("heroCta2")}
            </a>
          </>
        }
        aside={
          <div className="gx-ab-hero-photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/author/george-office.webp" alt="George Ogunbande at his desk" fetchPriority="high" />
          </div>
        }
      />

      <section className="gx-sec">
        <div className="gx-cs">
          {c.i("ways").map((w, i) => {
            const Icon = [Mic, Users, TrendingUp][i % 3];
            return (
              <div key={i} className="gx-cs-card">
                <div className="gx-cs-top">
                  <span className="gx-cs-icon" aria-hidden="true">
                    <Icon size={20} />
                  </span>
                  <span className="gx-cs-tag">{w.tag}</span>
                </div>
                <h3>{w.title}</h3>
                <p>{w.text}</p>
                <Link href={go(w.href)} className="gx-btn gx-btn-navy gx-cs-btn">
                  {w.button} <ArrowUpRight size={15} />
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      <section className="gx-ab-approach" id="speaking">
        <div className="gx-ab-approach-card gx-wm-speak">
          <div>
            <p className="gx-eyebrow is-light">{c.t("spEyebrow")}</p>
            <h2>
              <Rich text={c.t("spTitle")} />
            </h2>
            <p className="gx-wm-text">{c.t("spText")}</p>
            <a href={speakHref} className="gx-btn gx-btn-gold" {...(flowUrl ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
              {c.t("spButton")} <ArrowUpRight size={15} />
            </a>
          </div>
          <ol className="gx-wm-topics">
            {c.l("topics").map((t, i) => (
              <li key={t}>
                <b>{String(i + 1).padStart(2, "0")}</b>
                {t}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="gx-sec" id="consulting">
        <div className="gx-head">
          <div>
            <p className="gx-eyebrow">{c.t("csEyebrow")}</p>
            <h2>
              <Rich text={c.t("csTitle")} />
            </h2>
          </div>
          <div className="gx-aside">
            <p>{c.t("csText")}</p>
            <a href={mail("Consulting engagement")} className="gx-btn gx-btn-navy">
              {c.t("csButton")} <ArrowUpRight size={15} />
            </a>
          </div>
        </div>
        <div className="gx-cs">
          {c.i("areas").map((a, i) => {
            const Icon = [Compass, Users, Layers][i % 3];
            return (
              <div key={i} className="gx-cs-card">
                <div className="gx-cs-top">
                  <span className="gx-cs-icon" aria-hidden="true">
                    <Icon size={20} />
                  </span>
                  <span className="gx-cs-tag">
                    {String(i + 1).padStart(2, "0")} / {a.tag}
                  </span>
                </div>
                <h3>{a.title}</h3>
                <p>{a.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      <section className="gx-sec gx-app-apply" id="event">
        <div className="gx-app-side">
          <p className="gx-eyebrow">{c.t("evEyebrow")}</p>
          <h2>
            <Rich text={c.t("evTitle")} />
          </h2>
          <p className="gx-app-text">{c.t("evText")}</p>
          {flowUrl && (
            <>
              <a href={flowUrl} className="gx-btn gx-btn-gold" target="_blank" rel="noopener noreferrer">
                {c.t("flowButton")} <ArrowUpRight size={15} />
              </a>
              <small className="gx-wm-flow">{c.t("flowNote")}</small>
            </>
          )}
        </div>
        <SpeakingForm t={{ title: c.t("formTitle"), button: c.t("formButton"), note: c.t("formNote"), doneTitle: c.t("doneTitle"), doneText: c.t("doneText") }} />
      </section>

      <section className="gx-sec">
        <div className="gx-app-flow" id="contact">
          <div>
            <p className="gx-eyebrow">{c.t("boEyebrow")}</p>
            <h2>
              <Rich text={c.t("boTitle")} />
            </h2>
            <p className="gx-app-text">{c.t("boText")}</p>
            <div className="gx-row gx-wm-row">
              <Link href="/scorecard" className="gx-btn gx-btn-navy">
                {c.t("boButton1")} <ArrowUpRight size={15} />
              </Link>
              <Link href="/breakthrough" className="gx-btn gx-wm-ghost">
                {c.t("boButton2")}
              </Link>
            </div>
          </div>
          <div className="gx-wm-side">
            <div className="gx-wm-mini">
              <h3>{c.t("otherTitle")}</h3>
              <p>{c.t("otherText")}</p>
              <div className="gx-wm-links">
                <a href="#event">Speaking enquiry</a>
                <a href={mail("Consulting enquiry")}>Consulting enquiry</a>
              </div>
            </div>
            <div className="gx-wm-mini">
              <h3>{c.t("diffTitle")}</h3>
              <p>{c.t("diffText")}</p>
              <a href={mail("A project for George")} className="gx-btn gx-btn-navy">
                <Mail size={15} /> Email George
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
