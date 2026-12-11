import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Building2, Lightbulb, Sprout, UserCog } from "lucide-react";
import { ClosingCta, ConsultingCards, FaqSection, IconCards, PageHero, StepsBand } from "../PageBits";
import { mail } from "../content";
import { Rich } from "@/components/Rich";
import { pageContent } from "@/lib/site-content/server";

export async function generateMetadata(): Promise<Metadata> {
  const c = await pageContent("consulting");
  return { title: c.t("metaTitle"), description: c.t("metaDescription"), alternates: { canonical: "/consulting" } };
}



export default async function ConsultingPage() {
  const c = await pageContent("consulting");
  return (
    <div className="gx-home gx-ab">
      <PageHero
        eyebrow={c.t("heroEyebrow")}
        title={<Rich text={c.t("heroTitle")} />}
        lead={<Rich text={c.t("heroLead")} />}
        actions={
          <>
            <Link href="/book" className="gx-btn gx-btn-gold">
              {c.t("heroCta1")} <ArrowUpRight size={15} />
            </Link>
            <a href={mail("Consulting enquiry")} className="gx-btn gx-ab-ghost">
              {c.t("heroCta2")}
            </a>
          </>
        }
        aside={
          <div className="gx-ab-hero-photo is-wide">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/author/george-office.webp" alt="George Ogunbande at his desk" fetchPriority="high" />
          </div>
        }
      />

      <section className="gx-sec">
        <div className="gx-head">
          <div>
            <p className="gx-eyebrow">{c.t("areasEyebrow")}</p>
            <h2>
              <Rich text={c.t("areasTitle")} />
            </h2>
          </div>
          <p className="gx-aside">{c.t("areasAside")}</p>
        </div>
        <ConsultingCards />
      </section>

      <section className="gx-sec gx-pg-tight">
        <div className="gx-head">
          <div>
            <p className="gx-eyebrow">{c.t("whoEyebrow")}</p>
            <h2>
              <Rich text={c.t("whoTitle")} />
            </h2>
          </div>
          <p className="gx-aside">{c.t("whoAside")}</p>
        </div>
        <IconCards items={c.i("who")} icons={[Lightbulb, Building2, UserCog, Sprout]} />
      </section>

      <StepsBand
        eyebrow={c.t("stepsEyebrow")}
        title={<Rich text={c.t("stepsTitle")} />}
        aside={c.t("stepsAside")}
        steps={c.i("steps")}
      />

      <FaqSection items={c.i("faq")} intro={c.t("faqIntro")} />

      <ClosingCta />
    </div>
  );
}
