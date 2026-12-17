import type { Metadata } from "next";
import { ArrowUpRight, Check, CircleSlash, UserCheck } from "lucide-react";
import { Rich } from "@/components/Rich";
import { pageContent } from "@/lib/site-content/server";
import { FaqList, PageHero } from "../PageBits";
import { ApplicationForm } from "../ApplicationForm";

export async function generateMetadata(): Promise<Metadata> {
  const c = await pageContent("accelerator");
  return { title: { absolute: c.t("metaTitle") }, description: c.t("metaDescription"), alternates: { canonical: "/accelerator" } };
}

// The six-week Client Engine Accelerator ($3,000 CAD). By application.
export default async function AcceleratorPage() {
  const c = await pageContent("accelerator");
  return (
    <div className="gx-home gx-app-page">
      <PageHero
        eyebrow={c.t("heroEyebrow")}
        title={<Rich text={c.t("heroTitle")} />}
        lead={<Rich text={c.t("heroLead")} />}
        actions={
          <a href="#apply" className="gx-btn gx-btn-gold">
            {c.t("heroCta")} <ArrowUpRight size={15} />
          </a>
        }
        aside={
          <div className="gx-app-take">
            <p className="gx-eyebrow">{c.t("cardEyebrow")}</p>
            <h2 className="gx-app-price">{c.t("cardPrice")}</h2>
            <ul className="gx-app-checks">
              {c.l("cardItems").map((t) => (
                <li key={t}>
                  <Check size={16} aria-hidden="true" /> {t}
                </li>
              ))}
            </ul>
            <div className="gx-app-take-foot">
              <span>{c.t("cardNote")}</span>
            </div>
          </div>
        }
      />

      <section className="gx-sec gx-app-deliver">
        <div>
          <p className="gx-eyebrow">{c.t("dlEyebrow")}</p>
          <h2>
            <Rich text={c.t("dlTitle")} />
          </h2>
          <ul className="gx-app-list">
            {c.l("deliverables").map((d) => (
              <li key={d}>
                <Check size={16} aria-hidden="true" /> {d}
              </li>
            ))}
          </ul>
        </div>
        <div className="gx-app-invest">
          <p className="gx-eyebrow is-light">{c.t("invEyebrow")}</p>
          <b>{c.t("invPrice")}</b>
          <span className="gx-app-invest-sub">{c.t("invSub")}</span>
          <p>{c.t("invText")}</p>
          <a href="#apply" className="gx-btn gx-btn-gold">
            {c.t("invButton")} <ArrowUpRight size={15} />
          </a>
          <small>{c.t("invNote")}</small>
        </div>
      </section>

      <section className="gx-ab-approach gx-app-band">
        <div className="gx-ab-approach-card">
          <div className="gx-head">
            <div>
              <p className="gx-eyebrow is-light">{c.t("rmEyebrow")}</p>
              <h2>
                <Rich text={c.t("rmTitle")} />
              </h2>
            </div>
            <p className="gx-aside">{c.t("rmAside")}</p>
          </div>
          <ol className="gx-ab-steps gx-ce-steps is-grid">
            {c.i("weeks").map((w, i) => (
              <li key={i}>
                <span className="gx-ab-step-dot" aria-hidden="true" />
                <div className="gx-ab-step-card">
                  <b>{String(i + 1).padStart(2, "0")}</b>
                  <span className="gx-ce-tag">{w.tag}</span>
                  <h3>{w.title}</h3>
                  <p>{w.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="gx-sec">
        <div className="gx-cs gx-app-fit">
          <div className="gx-cs-card">
            <div className="gx-cs-top">
              <span className="gx-cs-icon" aria-hidden="true">
                <UserCheck size={20} />
              </span>
              <span className="gx-cs-tag">{c.t("fitEyebrow")}</span>
            </div>
            <h3>{c.t("fitTitle")}</h3>
            <p>{c.t("fitText")}</p>
          </div>
          <div className="gx-cs-card">
            <div className="gx-cs-top">
              <span className="gx-cs-icon" aria-hidden="true">
                <CircleSlash size={20} />
              </span>
              <span className="gx-cs-tag">{c.t("noEyebrow")}</span>
            </div>
            <h3>{c.t("noTitle")}</h3>
            <p>{c.t("noText")}</p>
          </div>
        </div>
      </section>

      <section className="gx-sec gx-app-apply" id="apply">
        <div className="gx-app-side">
          <h2>
            <Rich text={c.t("faqTitle")} />
          </h2>
          <div className="gx-faq gx-app-faq">
            <FaqList items={c.i("faq").map((f) => [f.q, f.a])} />
          </div>
        </div>
        <ApplicationForm
          kind="accelerator"
          t={{ title: c.t("formTitle"), note: c.t("formNote"), button: c.t("formButton"), doneTitle: c.t("doneTitle"), doneText: c.t("doneText") }}
        />
      </section>
    </div>
  );
}
