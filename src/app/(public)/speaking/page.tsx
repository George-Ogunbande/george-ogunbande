import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Briefcase, Mic, MessagesSquare, PenTool, Presentation, Users } from "lucide-react";
import { TalkBands } from "../TalkBands";
import { ClosingCta, FaqSection, IconCards, PageHero, StepsBand } from "../PageBits";
import { mail } from "../content";
import { Rich } from "@/components/Rich";
import { pageContent } from "@/lib/site-content/server";

const FORMAT_ICONS = [Mic, MessagesSquare, PenTool];

export async function generateMetadata(): Promise<Metadata> {
  const c = await pageContent("speaking");
  return { title: c.t("metaTitle"), description: c.t("metaDescription"), alternates: { canonical: "/speaking" } };
}




export default async function SpeakingPage() {
  const [c, shared] = await Promise.all([pageContent("speaking"), pageContent("shared")]);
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
            <a href={mail("Speaking enquiry")} className="gx-btn gx-ab-ghost">
              {c.t("heroCta2")}
            </a>
          </>
        }
        aside={
          <ul className="gx-pg-formats">
            {c.i("formats").map(({ title, text }, i) => {
              const Icon = FORMAT_ICONS[i % FORMAT_ICONS.length];
              return (
              <li key={i}>
                <span aria-hidden="true">
                  <Icon size={20} />
                </span>
                <div>
                  <b>{title}</b>
                  {text}
                </div>
              </li>
              );
            })}
          </ul>
        }
      />

      <section className="gx-sec">
        <div className="gx-head">
          <div>
            <p className="gx-eyebrow">{c.t("talksEyebrow")}</p>
            <h2>
              <Rich text={c.t("talksTitle")} />
            </h2>
          </div>
          <p className="gx-aside">{c.t("talksAside")}</p>
        </div>
        <TalkBands talks={shared.i("talks").map((t) => [t.title, t.who, t.text])} />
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
        <IconCards items={c.i("who")} icons={[Briefcase, Presentation, Users]} />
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
