"use server";
import { render } from "@/lib/email/layout";
import { notifyInbox } from "@/lib/email/notify-inbox";
import { sendEmail, sentRecently, siteUrl } from "@/lib/email/send";
import { getBrand } from "@/lib/brand";
import { createAdminClient } from "@/lib/supabase/admin";
import { brevoAddToList } from "@/lib/email/brevo";
import { pageContent } from "@/lib/site-content/server";
import { isAnswers, scoreAnswers, systemLabel, type Weakest } from "@/lib/scorecard";
import { APP_BUSINESS_TYPES, APP_CUSTOMER_VALUE, APP_ENQUIRIES, APP_READY, APP_REVENUE, INSTALL_BUSINESS_TYPES, INSTALL_LEAKS, REVENUE_BANDS, type ApplicationKind } from "@/lib/client-engine";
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
  // Optional since the registration step (22 Dec 2026) asks only name, email and reminders.
  businessType?: string;
  consent: boolean;
  remind?: boolean;
  // Saved-progress token from /scorecard/start: marks the assessment finished, which stops reminders.
  token?: string;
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
  // A retry after a failed email must not save the result twice: the saved-progress row records the first save.
  const progress = typeof input.token === "string" && /^[A-Za-z0-9_-]{20,64}$/.test(input.token) ? input.token : null;
  const { data: prior } = progress
    ? await (db.from("scorecard_progress" as never) as unknown as ReturnType<typeof db.from>).select("completed_at").eq("token", progress).maybeSingle()
    : { data: null };
  const saved = !!(prior as { completed_at: string | null } | null)?.completed_at;
  if (!repeat && !saved) {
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

  if (progress && !saved) {
    await (db.from("scorecard_progress" as never) as unknown as ReturnType<typeof db.from>)
      .update({ completed_at: now, answers: input.answers, step: 12 } as never)
      .eq("token", progress);
  }
  // Marketing (Brevo Client Engine list) only with an explicit opt-in.
  if (consent && !repeat) await brevoAddToList(email, first).catch(() => null);

  if (!repeat) {
    const brand = await getBrand();
    const k = COPY_KEY[r.weakest];
    const link = `${siteUrl()}/breakthrough`;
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
      { p: "Thank you for applying for the Client Engine Accelerator. George reads every application." },
      { p: "He will reply within two working days with a link to book your 30-minute strategy call, or, if it isn't a fit yet, with what will help instead." },
    ],
    reason: `You are receiving this because you applied for the Client Engine Accelerator on the ${brand.name} website.`,
  });
  await sendEmail({ to: email, kind: "application_confirmation", ref: email, subject: "We have your Client Engine application", ...mail });
  return { ok: "sent" };
}

// Free Breakthrough session and Accelerator applications. George reviews each one; qualified applicants get a
// private FlatPurse Flow link to book, so nothing is booked from this form.
export async function submitApplication(kind: ApplicationKind, _prev: FormState, fd: FormData): Promise<FormState> {
  if (clip(fd.get("website"), 50)) return { ok: "sent" };
  const pick = <T extends readonly string[]>(list: T, key: string) => list.find((t) => t === fd.get(key)) ?? null;
  const name = clip(fd.get("name"), 100);
  const email = clip(fd.get("email"), 200).toLowerCase();
  const biz = clip(fd.get("biz"), 200);
  const type = pick(APP_BUSINESS_TYPES, "type");
  const revenue = pick(APP_REVENUE, "revenue");
  const value = pick(APP_CUSTOMER_VALUE, "value");
  const enquiries = pick(APP_ENQUIRIES, "enquiries");
  const ready = pick(APP_READY, "ready");
  const challenge = clip(fd.get("challenge"), 2000);
  if (name.length < 1) return { error: "Please tell us your name." };
  if (!EMAIL.test(email)) return { error: "Please enter a valid email address so George can reply." };
  if (biz.length < 2) return { error: "Please add your business name and website." };
  if (!type || !revenue || !value || !enquiries || !ready) return { error: "Please answer each of the questions." };
  if (challenge.length < 5) return { error: "Please describe your biggest customer growth challenge." };
  if (await sentRecently(`${kind}_application`, email, 2)) return { ok: "sent" };

  const label = kind === "breakthrough" ? "Free breakthrough session" : "Client Engine Accelerator";
  // A scorecard finished in the same browser comes along as its 12 answers; scored here, never trusted as totals.
  const sc = clip(fd.get("scorecard"), 40).split(",").map(Number);
  const scored = isAnswers(sc) ? scoreAnswers(sc) : null;
  const scoreRow: [string, string][] = scored
    ? [["Scorecard", `${Math.round((scored.total / 24) * 100)}/100 · Get clients ${scored.get}/8 · Follow up ${scored.follow}/8 · Keep clients ${scored.keep}/8`]]
    : [];
  const notified = await notifyInbox({
    kind: `${kind}_application`,
    subject: `[${label}] ${name}, ${biz}`,
    replyTo: email,
    rows: [
      ["Application", label],
      ["Name", name],
      ["Email", email],
      ["Business and website", biz],
      ["Business type", type],
      ["Monthly revenue (CAD)", revenue],
      ["Average customer value", value],
      ["Monthly enquiries", enquiries],
      ["Ready to invest if it fits", ready],
      ...scoreRow,
    ],
    message: challenge,
  });
  if (!notified) return { error: "Your application couldn't be sent right now. Please email info@georgeogunbande.com instead." };

  const brand = await getBrand();
  const mail = render({
    preheader: "George has your application and will reply within two working days.",
    banner: "confirmation",
    heading: "We have your application",
    greeting: name.split(" ")[0],
    blocks:
      kind === "breakthrough"
        ? [
            { p: "Thank you for applying for a complimentary 30-minute Client Growth Breakthrough session. George reads every application." },
            { p: "If it is a fit, you will receive a private link to choose a time through FlatPurse Flow. You will get a confirmation and can manage the appointment from that link." },
          ]
        : [
            { p: "Thank you for applying for the Client Engine Accelerator. George reads every application." },
            { p: "He will reply within two working days. If it looks like a fit, you will receive a private link to book a call through FlatPurse Flow." },
          ],
    reason: `You are receiving this because you applied on the ${brand.name} website.`,
  });
  await sendEmail({ to: email, kind: `${kind}_application_confirmation`, ref: email, subject: `We have your ${label} application`, ...mail });
  return { ok: "sent" };
}

// Speaking enquiry from /work-with-me. Emails George; the event call itself is booked through FlatPurse Flow.
export async function submitSpeakingEnquiry(_prev: FormState, fd: FormData): Promise<FormState> {
  if (clip(fd.get("website"), 50)) return { ok: "sent" };
  const name = clip(fd.get("name"), 100);
  const email = clip(fd.get("email"), 200).toLowerCase();
  const org = clip(fd.get("org"), 200);
  const date = clip(fd.get("date"), 20);
  const goals = clip(fd.get("goals"), 2000);
  if (name.length < 1) return { error: "Please tell us your name." };
  if (!EMAIL.test(email)) return { error: "Please enter a valid email address so George can reply." };
  if (org.length < 2) return { error: "Please add your organization." };
  if (goals.length < 5) return { error: "Please tell George about the audience and your goals." };
  if (await sentRecently("speaking_enquiry", email, 2)) return { ok: "sent" };
  const notified = await notifyInbox({
    kind: "speaking_enquiry",
    subject: `[Speaking enquiry] ${org}, ${name}`,
    replyTo: email,
    rows: [
      ["Name", name],
      ["Email", email],
      ["Organization", org],
      ["Event date", date || "Not set yet"],
    ],
    message: goals,
  });
  if (!notified) return { error: "Your enquiry couldn't be sent right now. Please email info@georgeogunbande.com instead." };
  return { ok: "sent" };
}
