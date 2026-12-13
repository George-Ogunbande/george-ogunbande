"use server";
import { render } from "@/lib/email/layout";
import { notifyInbox } from "@/lib/email/notify-inbox";
import { sendEmail, sentRecently, siteUrl } from "@/lib/email/send";
import { getBrand } from "@/lib/brand";
import { createAdminClient } from "@/lib/supabase/admin";
import { pageContent } from "@/lib/site-content/server";
import { isAnswers, scoreAnswers, systemLabel, type Weakest } from "@/lib/scorecard";
import { INSTALL_BUSINESS_TYPES, INSTALL_LEAKS, REVENUE_BANDS } from "@/lib/client-engine";
import type { FormState } from "@/lib/form-state";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const clip = (v: unknown, max: number) => String(v ?? "").trim().slice(0, max);

// Funnel events for George's weekly numbers (scorecard views, starts, answers, results, audit clicks). Only known
// events with small, flat properties are stored.
const EVENTS = ["scorecard_view", "scorecard_start", "scorecard_answer", "scorecard_email_submit", "scorecard_result", "leak_audit_click", "leak_audit_booked"] as const;
type FunnelEvent = (typeof EVENTS)[number];

function cleanProps(props: unknown) {
  const out: Record<string, string | number | boolean> = {};
  if (!props || typeof props !== "object") return out;
  for (const [k, v] of Object.entries(props).slice(0, 12)) {
    if (!/^[a-z_]{1,40}$/.test(k)) continue;
    if (typeof v === "number" && Number.isFinite(v)) out[k] = v;
    else if (typeof v === "boolean") out[k] = v;
    else if (typeof v === "string") out[k] = v.slice(0, 120);
  }
  return out;
}

export async function logFunnel(event: FunnelEvent, props?: Record<string, unknown>) {
  if (!EVENTS.includes(event)) return;
  await createAdminClient()
    .from("funnel_events")
    .insert({ event, props: cleanProps(props) })
    .then(
      () => undefined,
      () => undefined,
    );
}

const SYSTEM_NAME: Record<Weakest, string> = { get_clients: "Get clients", follow_up: "Follow up", keep_clients: "Keep clients", ahead: "Ahead" };
const COPY_KEY: Record<Weakest, string> = { get_clients: "get", follow_up: "follow", keep_clients: "keep", ahead: "ahead" };

export type ScorecardSubmit = {
  first: string;
  email: string;
  businessType: string;
  consent: boolean;
  answers: number[];
  utm?: Record<string, string> | null;
};

// Email step of the scorecard: saves the result and contact, tags them scorecard + weak_{system}, and sends the
// results email straight away (transactional, so it goes whether or not they ticked the marketing box). Only a
// ticked box joins the marketing list. The visitor sees their results whatever happens here.
export async function submitScorecard(input: ScorecardSubmit): Promise<{ ok: boolean; error?: string }> {
  const first = clip(input?.first, 60);
  const email = clip(input?.email, 200).toLowerCase();
  const c = await pageContent("scorecard");
  const businessType = c.l("businessTypes").find((t) => t === input?.businessType) ?? null;
  if (first.length < 1) return { ok: false, error: "Please tell us your first name." };
  if (!EMAIL.test(email)) return { ok: false, error: "Please enter a valid email address." };
  if (!businessType) return { ok: false, error: "Please choose what kind of business you run." };
  if (!isAnswers(input?.answers)) return { ok: false, error: "Please answer all 12 questions first." };

  const consent = input.consent === true;
  const r = scoreAnswers(input.answers);
  const utm: Record<string, string> = {};
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]) {
    const v = input.utm?.[k];
    if (typeof v === "string" && v) utm[k] = v.slice(0, 100);
  }
  const now = new Date().toISOString();
  const db = createAdminClient();
  const tags = ["scorecard", `weak_${r.weakest}`];

  // A second submit within two minutes (double click, background retry) saves and emails once.
  const repeat = await sentRecently("scorecard_results", email, 2);
  if (!repeat) {
    await db.from("scorecard_results").insert({
      email,
      first_name: first,
      business_type: businessType,
      answers: input.answers,
      score: r.total,
      score_get: r.get,
      score_follow: r.follow,
      score_keep: r.keep,
      weakest: r.weakest,
      band: r.weakest,
      marketing_consent: consent,
      consent_at: consent ? now : null,
      utm: Object.keys(utm).length ? utm : null,
    });

    const { data: existing } = await db.from("subscribers").select("wants_updates, tags").eq("email", email).maybeSingle();
    const keep = (existing?.tags ?? []).filter((t) => !t.startsWith("weak_"));
    await db.from("subscribers").upsert(
      { email, first_name: first, source: existing ? undefined : "scorecard", wants_updates: consent || !!existing?.wants_updates, tags: [...new Set([...keep, ...tags])] },
      { onConflict: "email" },
    );
  }

  if (!repeat) {
    const brand = await getBrand();
    const k = COPY_KEY[r.weakest];
    const link = `${siteUrl()}/leak-audit?system=${r.weakest}&score=${r.total}`;
    const mail = render({
      preheader: `Your weakest system: ${SYSTEM_NAME[r.weakest]}. Your fix for this week is inside.`,
      banner: "confirmation",
      heading: c.t(`${k}Head`),
      greeting: first,
      blocks: [
        { p: r.weakest === "ahead" ? c.t("aheadLabel") : `${c.t("weakLabel")} ${SYSTEM_NAME[r.weakest]}` },
        {
          list: [
            `Get clients: ${systemLabel(r.get)} · ${r.get}/8`,
            `Follow up: ${systemLabel(r.follow)} · ${r.follow}/8`,
            `Keep clients: ${systemLabel(r.keep)} · ${r.keep}/8`,
            `Total score: ${r.total}/24`,
          ],
        },
        { p: c.t(`${k}Body`) },
        { quote: `${c.t("fixLabel")}: ${c.t(`${k}Fix`)}` },
        { p: `${c.t("ctaTitle")} ${c.t("ctaText")}` },
      ],
      cta: { label: c.t("ctaButton"), url: link },
      reason: `You are receiving this because you took the Client Engine Scorecard on the ${brand.name} website.`,
    });
    const sent = await sendEmail({ to: email, kind: "scorecard_results", ref: email, subject: "Your Client Engine Scorecard results", ...mail });
    if (!sent.ok) return { ok: false, error: "We couldn't send your results email just now." };
  }
  await logFunnel("scorecard_email_submit", { business_type: businessType, consent });
  return { ok: true };
}

// "Apply for a founding spot" on /client-engine: sends the application to the inbox, confirms to the applicant and,
// only when they tick the box, adds them to George's email list.
export async function applyFoundingSpot(_prev: FormState, fd: FormData): Promise<FormState> {
  if (clip(fd.get("website"), 50)) return { ok: "sent" };
  const first = clip(fd.get("first"), 60);
  const email = clip(fd.get("email"), 200).toLowerCase();
  const phone = clip(fd.get("phone"), 30);
  const biz = clip(fd.get("biz"), 200);
  const type = INSTALL_BUSINESS_TYPES.find((t) => t === fd.get("type")) ?? null;
  const revenue = REVENUE_BANDS.find((t) => t === fd.get("revenue")) ?? null;
  const leak = INSTALL_LEAKS.find((t) => t === fd.get("leak")) ?? "Not sure";
  const consent = fd.get("consent") === "on";
  if (first.length < 1) return { error: "Please tell us your first name." };
  if (!EMAIL.test(email)) return { error: "Please enter a valid email address so George can reply." };
  if (biz.length < 2) return { error: "Please add your business name and website." };
  if (!type || !revenue) return { error: "Please choose your kind of business and rough monthly revenue." };
  if (await sentRecently("application", email, 2)) return { ok: "sent" };

  const notified = await notifyInbox({
    kind: "application",
    subject: `[Founding spot] ${first}, ${biz}`,
    replyTo: email,
    rows: [
      ["First name", first],
      ["Email", email],
      ["Phone", phone || "Not given"],
      ["Business and website", biz],
      ["Kind of business", type],
      ["Monthly revenue", revenue],
      ["Losing the most customers at", leak],
      ["Emails from George", consent ? "Yes, opted in" : "No"],
    ],
  });
  if (!notified) return { error: "Your application couldn't be sent right now. Please email info@georgeogunbande.com instead." };

  const db = createAdminClient();
  if (consent) {
    const { data: existing } = await db.from("subscribers").select("tags").eq("email", email).maybeSingle();
    await db
      .from("subscribers")
      .upsert({ email, first_name: first, wants_updates: true, source: existing ? undefined : "client_engine", tags: [...new Set([...(existing?.tags ?? []), "install_applicant"])] }, { onConflict: "email" });
  }

  const brand = await getBrand();
  const mail = render({
    preheader: "George has your application and will reply within two working days.",
    banner: "confirmation",
    heading: "We have your application",
    greeting: first,
    blocks: [
      { p: "Thank you for applying for a founding spot in the Client Engine Install. George reads every application." },
      { p: "He will reply within two working days with a link to book your 30-minute strategy call, or, if it isn't a fit yet, with what will help instead." },
    ],
    reason: `You are receiving this because you applied for the Client Engine Install on the ${brand.name} website.`,
  });
  await sendEmail({ to: email, kind: "application_confirmation", ref: email, subject: "We have your Client Engine application", ...mail });
  return { ok: "sent" };
}
