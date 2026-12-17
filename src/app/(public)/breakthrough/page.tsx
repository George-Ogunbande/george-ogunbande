import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Check, Clock, Globe, Phone } from "lucide-react";
import { Rich } from "@/components/Rich";
import { pageContent } from "@/lib/site-content/server";
import { PageHero } from "../PageBits";
import { ApplicationForm } from "../ApplicationForm";

export async function generateMetadata(): Promise<Metadata> {
  const c = await pageContent("breakthrough");
  return { title: { absolute: c.t("metaTitle") }, description: c.t("metaDescription"), alternates: { canonical: "/breakthrough" } };
}

// The complimentary 30-minute Client Growth Breakthrough. Applications go to George; qualified applicants book through FlatPurse Flow.
export default async function BreakthroughPage() {
  const c = await pageContent("breakthrough");
  const flowUrl = c.t("flowUrl").trim();
  const FactIcons = [Clock, Phone, Globe];
  return (
    <div className="gx-home gx-app-page">
      <PageHero
        eyebrow={c.t("heroEyebrow")}
        title={<Rich text={c.t("heroTitle")} />}
        lead={<Rich text={c.t("heroLead")} />}
        actions={
          <>
            <a href="#apply" className="gx-btn gx-btn-gold">
              {c.t("heroCta")} <ArrowUpRight size={15} />
            </a>
            <span className="gx-app-hero-note">{c.t("heroNote")}</span>
          </>
        }
        aside={
          <div className="gx-app-take">
            <p className="gx-eyebrow">{c.t("takeEyebrow")}</p>
            <h2>{c.t("takeTitle")}</h2>
            <ul className="gx-app-checks">
              {c.l("takeItems").map((t) => (
                <li key={t}>
                  <Check size={16} aria-hidden="true" /> {t}
                </li>
              ))}
            </ul>
            <div className="gx-app-take-foot">
              <b>{c.t("takeFree")}</b>
              <span>{c.t("takeNote")}</span>
            </div>
          </div>
        }
      />

      <section className="gx-ab-approach gx-app-band">
        <div className="gx-ab-approach-card">
          <div className="gx-head">
            <div>
              <p className="gx-eyebrow is-light">{c.t("agEyebrow")}</p>
              <h2>
                <Rich text={c.t("agTitle")} />
              </h2>
            </div>
            <p className="gx-aside">{c.t("agAside")}</p>
          </div>
          <ol className="gx-ab-steps gx-ce-steps">
            {c.i("agenda").map((st, i) => (
              <li key={i}>
                <span className="gx-ab-step-dot" aria-hidden="true" />
                <div className="gx-ab-step-card">
                  <b>{String(i + 1).padStart(2, "0")}</b>
                  <span className="gx-ce-tag">{st.tag}</span>
                  <h3>{st.title}</h3>
                  <p>{st.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="gx-sec gx-app-apply" id="apply">
        <div className="gx-app-side">
          <figure className="gx-app-host">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/author/george-portrait.jpg" alt="George Ogunbande" loading="lazy" />
            <figcaption>
              <b>{c.t("hostName")}</b>
              <span>{c.t("hostRole")}</span>
            </figcaption>
          </figure>
          <p className="gx-eyebrow">{c.t("limEyebrow")}</p>
          <h2>
            <Rich text={c.t("limTitle")} />
          </h2>
          <p className="gx-app-text">{c.t("limText")}</p>
          <Link href="/scorecard" className="gx-btn gx-btn-navy">
            {c.t("limButton")} <ArrowUpRight size={15} />
          </Link>
        </div>
        <ApplicationForm
          kind="breakthrough"
          t={{ title: c.t("formTitle"), note: c.t("formNote"), button: c.t("formButton"), doneTitle: c.t("doneTitle"), doneText: c.t("doneText") }}
        />
      </section>

      <section className="gx-sec">
        <div className="gx-app-flow">
          <div>
            <p className="gx-eyebrow">{c.t("bkEyebrow")}</p>
            <h2>
              <Rich text={c.t("bkTitle")} />
            </h2>
            <p className="gx-app-text">{c.t("bkText")}</p>
          </div>
          <div className="gx-app-flow-card">
            <ul>
              {c.l("bkFacts").map((f, i) => {
                const Icon = FactIcons[i % 3];
                return (
                  <li key={f}>
                    <span aria-hidden="true">
                      <Icon size={18} />
                    </span>
                    {f}
                  </li>
                );
              })}
            </ul>
            {flowUrl && (
              <a href={flowUrl} className="gx-btn gx-btn-gold" target="_blank" rel="noopener noreferrer">
                {c.t("flowButton")} <ArrowUpRight size={15} />
              </a>
            )}
            <small>{c.t("flowNote")}</small>
          </div>
        </div>
      </section>
    </div>
  );
}
