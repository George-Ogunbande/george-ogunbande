import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { pageContent } from "@/lib/site-content/server";
import { Rich } from "@/components/Rich";
import { getSchedulingSettings, getSessionTypes } from "@/lib/data/scheduling";
import { dateKey, localDate } from "@/lib/scheduling";
import { WEAKEST_VALUES } from "@/lib/scorecard";
import { LeakAuditForm } from "./LeakAuditForm";
import "../engine.css";

export async function generateMetadata(): Promise<Metadata> {
  const c = await pageContent("leakAudit");
  return { title: c.t("metaTitle"), description: c.t("metaDescription"), alternates: { canonical: "/leak-audit" } };
}

const SYSTEM: Record<string, string> = { get_clients: "Get clients", follow_up: "Follow up", keep_clients: "Keep clients", ahead: "All three solid" };

// Free 15-minute leak audit: what happens on the call, and a booking form with George's next open 15-minute slots
// (the "Free leak audit" session type in Admin > Consulting). Linked from the scorecard results with
// ?system={weakest}&score={total}.
export default async function LeakAuditPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const c = await pageContent("leakAudit");
  return (
    <div className="ge">
      <section className="ge-wrap ge-hero" style={{ paddingBottom: 80 }}>
        <div className="ge-hero-main" style={{ flexBasis: 480, gap: 20 }}>
          <p className="ge-eyebrow">{c.t("eyebrow")}</p>
          <h1 style={{ fontSize: 44, lineHeight: 1.12 }}>
            <Rich text={c.t("title")} />
          </h1>
          <p className="ge-lead">{c.t("lead")}</p>
          <div className="ge-form" style={{ gap: 12, marginTop: 4 }}>
            <h2 style={{ fontSize: 18, fontWeight: 700 }}>{c.t("callTitle")}</h2>
            {c.l("callSteps").map((s, i) => (
              <div key={s} className="ge-num">
                <span>{i + 1}</span>
                <p>{s}</p>
              </div>
            ))}
          </div>
          <div className="ge-byline">
            <img src="/author/george-portrait.jpg" alt="" />
            <span>
              <b>{c.t("hostName")}</b>
              <br />
              <Rich text={c.t("hostLine")} />
            </span>
          </div>
        </div>
        <div className="ge-card" style={{ flexBasis: 400, gap: 14 }}>
          <Suspense fallback={<div className="et-skel" style={{ height: 560 }} />}>
            <Booking searchParams={searchParams} />
          </Suspense>
        </div>
      </section>
    </div>
  );
}

async function Booking({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await connection();
  const [c, types, settings, sp] = await Promise.all([pageContent("leakAudit"), getSessionTypes(), getSchedulingSettings(), searchParams]);
  const type = types.find((t) => t.title.toLowerCase().includes("leak audit")) ?? types.find((t) => t.duration_minutes === 15 && t.price_minor === 0);
  const t = { title: c.t("formTitle"), leakLabel: c.t("leakLabel"), leaks: c.l("leaks"), slotLabel: c.t("slotLabel"), button: c.t("button"), fine: c.t("fine"), noTimes: c.t("noTimes") };
  if (!type) {
    return (
      <div className="ge-form">
        <h2 className="ge-serif" style={{ fontSize: 24 }}>
          {t.title}
        </h2>
        <p className="ge-lead" style={{ fontSize: 15 }}>
          {t.noTimes}
        </p>
      </div>
    );
  }
  const system = typeof sp.system === "string" && (WEAKEST_VALUES as readonly string[]).includes(sp.system) ? SYSTEM[sp.system] : "";
  const score = typeof sp.score === "string" && /^\d{1,2}$/.test(sp.score) && Number(sp.score) <= 24 ? sp.score : "";
  const scorecard = system ? `${system === "All three solid" ? system : `weakest system ${system}`}${score ? `, ${score}/24` : ""}` : "";
  const today = localDate(Date.now(), settings.timezone);
  return (
    <LeakAuditForm
      typeId={type.id}
      todayKey={dateKey(today.y, today.m, today.d)}
      days={Math.min(settings.max_days_ahead, 21)}
      ownerTimezone={settings.timezone}
      scorecard={scorecard}
      t={t}
    />
  );
}
