import "server-only";
import { after } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Json } from "@/lib/database.types";
import { emailConfigured } from "@/lib/email/send";
import { dispatchOutbox } from "@/lib/brevo/outbox";
import { plan, scoreOf, type Scope } from "@/lib/brevo/routing";
import { saveBooking } from "./bookings";
import { attemptFor, newToken } from "./links";
import { intake } from "./intake";

// Server side of the Client Engine funnel, ported from the supplied reference service (api.mjs) to Supabase.
// Every form is saved in one database transaction together with its consent records and the Brevo work it causes
// (migration 0021). Brevo itself is only contacted afterwards, from the queue, so a slow or failing email service
// never loses a lead or holds up a question.

type Row = Record<string, unknown>;
const db = () => createAdminClient();
const json = (v: unknown) => v as Json;
// Sends whatever this request queued, after the visitor has their answer.
const deliver = () => after(() => dispatchOutbox());

const env = () => ({
  FLOW_BOOKING_URL: process.env.FLOW_BOOKING_URL || "",
  META_PIXEL_ID: process.env.META_PIXEL_ID || process.env.NEXT_PUBLIC_META_PIXEL_ID || "",
  META_TOKEN: process.env.META_TOKEN || "",
  META_VERSION: process.env.META_VERSION || "",
  META_TEST_CODE: process.env.META_TEST_CODE || "",
});

const required = ["name", "email", "type"];
const weights = [[0, 4, 13, 15], [2, 7, 11, 14, 15, 0], [20, 20, 20, 20, 20, 0], [15, 9, 0], [25, 16, 8, 0], [10, 9, 4, 0]];
function qualify(o: Record<string, string>) {
  const pos = intake.map(([k, , opts]) => opts.indexOf(o[k]));
  if (pos.includes(-1)) return null;
  const points = pos.map((p, i) => weights[i][p]),
    score = points.reduce((a, b) => a + b, 0);
  const status =
    score < 50 || pos[4] === 3
      ? "nurture"
      : score >= 75 && pos[0] >= 2 && pos[2] < 5 && pos[3] === 0 && pos[4] === 0 && pos[5] < 2
        ? "qualified"
        : "review";
  return { score, points, status };
}

export const reply = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" } });

// The public origin of this request (Vercel passes the real host in x-forwarded-host).
export function originOf(req: Request) {
  const h = req.headers;
  const host = h.get("x-forwarded-host") || h.get("host") || new URL(req.url).host;
  const proto = h.get("x-forwarded-proto") || new URL(req.url).protocol.replace(":", "");
  return `${proto}://${host}`;
}
const sameOrigin = (req: Request) => req.headers.get("origin") === originOf(req);

function flow() {
  try {
    const u = new URL(env().FLOW_BOOKING_URL);
    if (u.protocol === "https:" && /(^|\.)flatpurse\.com$/.test(u.hostname)) return u.href;
  } catch {}
  return null;
}
export function config() {
  const e = env();
  return {
    pixel: /^\d+$/.test(e.META_PIXEL_ID) ? e.META_PIXEL_ID : null,
    meta: !!(e.META_TOKEN && e.META_PIXEL_ID && /^v\d+\.\d+$/.test(e.META_VERSION)),
    flow: !!flow(),
  };
}
async function setDispatch(lead: string, event: string, state: string) {
  await db().from("ce_dispatch").upsert({ lead, event, state, updated_at: new Date().toISOString() });
}

type Lead = { email: string; ads?: boolean; ua?: string; origin?: string; paid?: number };
// Meta conversion events, once each, and only for visitors who allowed ad measurement.
async function notify(id: string, d: Lead, event: string) {
  const e = env(),
    cfg = config();
  if (!cfg.meta || !cfg.pixel || !d.ads) return;
  const { data: claimed } = await db().rpc("ce_claim_dispatch", { p_lead: id, p_event: event });
  if (!claimed) return;
  let state = "failed";
  try {
    const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(d.email.toLowerCase()));
    const em = Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
    const web = ["Lead", "SubmitApplication", "Schedule"].includes(event);
    const body: Row = {
      data: [
        {
          event_name: event,
          event_id: id + "-" + event,
          event_time: Math.floor(Date.now() / 1000),
          action_source: web ? "website" : "system_generated",
          ...(web ? { event_source_url: d.origin } : {}),
          user_data: { em: [em], ...(web ? { client_user_agent: d.ua } : {}) },
          ...(event === "Purchase" ? { custom_data: { currency: "CAD", value: d.paid } } : {}),
        },
      ],
    };
    if (e.META_TEST_CODE) body.test_event_code = e.META_TEST_CODE;
    const res = await fetch("https://graph.facebook.com/" + e.META_VERSION + "/" + cfg.pixel + "/events", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + e.META_TOKEN },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) state = "sent";
  } catch {}
  await setDispatch(id, event, state);
}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const consent = (scope: Scope, source: string, version: string, outbox: unknown[] = []) => ({ scope, source, version, outbox });

export async function assessment(req: Request) {
  const fail = (error = "Please check your details.", status = 400) => reply({ error }, status);
  if (req.method !== "POST" || !sameOrigin(req) || !req.headers.get("content-type")?.startsWith("application/json"))
    return fail("Request declined.", 403);
  let v: Row;
  try {
    const body = await req.text();
    if (body.length > 2200) return fail();
    v = JSON.parse(body);
  } catch {
    return fail();
  }
  if (!v || typeof v !== "object") return fail();
  if (v.action === "register") return register(req, v);
  if (v.action === "relink") return relink(v);

  if (v.action === "stop") {
    const a = await attemptFor(v.stop, "stop");
    return a ? stopReminders(a.email, a.id, "stop_link") : fail("Invalid link.", 404);
  }
  const a = await attemptFor(v.token, "resume");
  if (!a) return fail("This private link has expired or is invalid.", 404);
  const answers: number[] = JSON.parse(a.answers);
  const info = (now = answers) => ({ ok: true, answers: now, remind: a.remind && !a.stopped, enabled: a.enabled });
  if (v.action === "resume") return reply({ ...info(), followup: a.finished ? await hasConsent(a.email, "scorecard_followup") : false });
  if (v.action === "optout") return stopReminders(a.email, a.id, "scorecard");
  if (v.action === "followup") return a.finished ? followup(a.email, a.id, answers) : fail();

  const index = v.index as number,
    value = v.value as number;
  if (v.action !== "answer" || !Number.isInteger(index) || index < 0 || index > 11 || index > answers.length || ![0, 1, 2].includes(value))
    return fail();
  if (a.finished) return reply(info());
  // The score is worked out here from the saved answers, never taken from the browser. If another tab changed an answer
  // in between, the database refuses and it is worked out again.
  let saved = answers;
  for (let turn = 0; turn < 3; turn++) {
    const next = [...saved];
    next[index] = value;
    let finish = null;
    if (next.length === 12) {
      const s = scoreOf(next);
      finish = { expected: next, areas: s.areas, score: s.score, priority: s.priority, outbox: plan.completed(a.id, s, { followup: await hasConsent(a.email, "scorecard_followup") }) };
    }
    const { data, error } = await db().rpc("ce_answer", { p_attempt: a.id, p_question: index, p_value: value, p_now: Date.now(), p_finish: json(finish) });
    const r = data as { answers?: number[]; finished?: boolean; error?: string } | null;
    if (error || !r) return fail("We could not save that answer. Please try again.", 500);
    if (r.error === "changed" && r.answers) {
      saved = r.answers;
      continue;
    }
    if (r.error) return fail("Progress changed in another tab. Reload to continue.", 409);
    if (r.finished) deliver();
    return reply(info(r.answers));
  }
  return fail("Progress changed in another tab. Reload to continue.", 409);
}

async function hasConsent(email: string, scope: Scope) {
  const { data } = await db().from("ce_consents").select("id").eq("email", email).eq("scope", scope).is("revoked_at", null).limit(1);
  return !!data?.length;
}

// Saves the contact, attempt, registration time, consent records, private link and queued work together. Question one
// is only shown after this has been committed. Sending the same form again (same request id) returns the same attempt.
async function register(req: Request, v: Row) {
  const fail = (error = "Please check your details.", status = 400) => reply({ error }, status);
  const name = typeof v.name === "string" ? v.name.trim() : "",
    email = typeof v.email === "string" ? v.email.trim().toLowerCase() : "";
  if (!name || name.length > 80 || /[\r\n<>]/.test(name) || email.length > 140 || !EMAIL.test(email)) return fail();
  const id = crypto.randomUUID(),
    remind = v.remind === true,
    tips = v.tips === true,
    enabled = remind && emailConfigured(),
    ads = v.ads === true && !!config().pixel;
  const { token, link } = newToken();
  const details = { name, email, ads, ua: ads ? req.headers.get("user-agent")?.slice(0, 300) : undefined, origin: originOf(req) + "/" };
  const { data, error } = await db().rpc("ce_commit", {
    p: json({
      email,
      first_name: name,
      request_key: typeof v.request === "string" && UUID.test(v.request) ? v.request : null,
      now: Date.now(),
      attempt: { id, remind, enabled },
      request: { id, kind: "registration", name, source: String(v.source || "direct").slice(0, 70), details },
      link,
      consents: [...(remind ? [consent("scorecard_reminders", "scorecard_registration", "reminders-2026-12")] : []), ...(tips ? [consent("tips", "scorecard_registration", "tips-2026-12")] : [])],
      outbox: plan.registered(id, { remind, tips }),
    }),
  });
  const r = data as { id?: string; error?: string } | null;
  if (r?.error === "rate") return fail("Please use your existing link or try again later.", 429);
  if (error || !r?.id) return fail("We could not save your details. Please try again.", 500);
  after(() => notify(r.id!, details, "Lead"));
  deliver();
  const saved = await attemptFor(token, "resume");
  return reply({ ok: true, token, eventID: r.id + "-Lead", remind, enabled, answers: saved ? JSON.parse(saved.answers) : [] });
}

// Emails a fresh private link to the address on file. The answer is the same whether or not the address is known, so
// it can't be used to find out who took the scorecard. Three requests an hour per address.
async function relink(v: Row) {
  const email = typeof v.email === "string" ? v.email.trim().toLowerCase() : "";
  if (email.length > 140 || !EMAIL.test(email)) return reply({ error: "Please check your email address." }, 400);
  if (!emailConfigured()) return reply({ ok: true, enabled: false });
  const [{ data }, { count }] = await Promise.all([
    db().from("ce_attempts").select("id").eq("email", email).is("finished", null).order("created", { ascending: false }).limit(1),
    db().from("brevo_outbox").select("seq", { count: "exact", head: true }).eq("contact", email).eq("event", "scorecard.link_requested").gt("created_at", new Date(Date.now() - 3_600_000).toISOString()),
  ]);
  if (data?.length && (count ?? 0) < 3) {
    await db().rpc("brevo_enqueue", { p_contact: email, p_rows: json(plan.resumeLink(crypto.randomUUID(), data[0].id)) });
    deliver();
  }
  return reply({ ok: true, enabled: true });
}

async function stopReminders(email: string, attempt: string, source: string) {
  const { error } = await db().rpc("ce_commit", {
    p: json({ email, revoke: { scopes: ["scorecard_reminders"], source }, outbox: plan.withdrawn(crypto.randomUUID(), ["scorecard_reminders"]) }),
  });
  // Also covers an attempt whose permission had already been withdrawn.
  await db().from("ce_attempts").update({ stopped: Date.now() }).eq("id", attempt).is("stopped", null).is("finished", null);
  deliver();
  return reply({ ok: !error, cancelled: !error }, error ? 500 : 200);
}

// "Email me my results" on the results screen. The results themselves are shown either way.
async function followup(email: string, attempt: string, answers: number[]) {
  const { error } = await db().rpc("ce_commit", {
    p: json({ email, consents: [consent("scorecard_followup", "scorecard_results", "followup-2026-12", plan.followupGranted(attempt, scoreOf(answers)))] }),
  });
  if (error) return reply({ error: "We could not save that. Please try again." }, 500);
  deliver();
  return reply({ ok: true, enabled: emailConfigured() });
}

export async function submit(req: Request) {
  const fail = (status: number) => Response.json({ ok: false }, { status });
  if (req.method !== "POST" || !req.headers.get("content-type")?.startsWith("application/json")) return fail(405);
  const o = req.headers.get("origin");
  if (!o || new URL(o).host !== new URL(originOf(req)).host) return fail(403);
  let v: Row;
  try {
    const raw = await req.text();
    if (raw.length > 4800) return fail(413);
    v = JSON.parse(raw);
  } catch {
    return fail(400);
  }
  const kind = v?.kind as string;
  if (!["apply", "apply-free", "save", "waitlist", "vip"].includes(kind)) return fail(400);
  const obj: Record<string, string> = {};
  const fields = kind.startsWith("apply") ? required.concat("goal", intake.map((x) => x[0])) : required;
  for (const k of fields) {
    const x = v[k];
    if (typeof x !== "string" || !x.trim() || x.length > (k === "goal" ? 700 : 140)) return fail(400);
    obj[k] = x.trim();
  }
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(obj.email)) return fail(400);
  obj.email = obj.email.toLowerCase();
  const scores = v.scores as number[] | null | undefined;
  if (scores != null && (!Array.isArray(scores) || scores.length !== 3 || !scores.every((x) => Number.isInteger(x) && x >= 0 && x <= 8)))
    return fail(400);
  if (kind === "save" && !scores) return fail(400);
  const app = kind.startsWith("apply"),
    result = app ? qualify(obj) : null;
  if (app && !result) return fail(400);
  // Duplicate guard: the same email sending the same kind of form within 10 minutes is answered with the first one.
  const { data: recent } = await db()
    .from("ce_requests")
    .select("id, status")
    .eq("email", obj.email)
    .eq("kind", kind)
    .gt("received", new Date(Date.now() - 600000).toISOString())
    .order("received", { ascending: false })
    .limit(1);
  const dup = (recent as { id: string; status: string }[] | null)?.[0];
  let status = dup?.status || result?.status || "new",
    id = dup?.id || crypto.randomUUID();
  const origin = originOf(req);
  const d = {
    ...obj, email: obj.email, scores, result, mail: v.mail === "on", ads: v.ads === true && !!config().pixel, origin: origin + "/",
    ua: v.ads === true ? req.headers.get("user-agent")?.slice(0, 300) : undefined,
  };
  if (!dup) {
    // The application, the permissions ticked on it, George's alert and the applicant's list are saved together.
    const { data: saved, error } = await db().rpc("ce_commit", {
      p: json({
        email: obj.email,
        first_name: obj.name.split(/\s+/)[0],
        request_key: typeof v.request === "string" && UUID.test(v.request) ? v.request : null,
        request: { id, kind, name: obj.name, source: String(v.source || "direct").slice(0, 70), details: d, status },
        consents: [
          ...(d.mail && (app || kind === "save") ? [consent("tips", `form:${kind}`, "tips-2026-12", plan.granted("tips"))] : []),
          ...(kind === "apply-free" && v.after === "on" ? [consent("breakthrough_followup", "form:apply-free", "after-session-2026-12")] : []),
        ],
        outbox: kind === "apply" || kind === "apply-free" ? plan.applied(id, kind) : [],
      }),
    });
    const r = saved as { id?: string; status?: string; repeat?: boolean } | null;
    if (error || !r?.id) return fail(500);
    if (r.repeat) {
      id = r.id;
      status = r.status ?? status;
    }
    deliver();
  }
  const event = app ? "SubmitApplication" : "Lead";
  after(() => Promise.all([notify(id, d, event), status === "qualified" && notify(id, d, "QualifiedLead")]));
  return reply({
    ok: true, event, eventID: id + "-" + event, path: status,
    ...(status === "nurture"
      ? {
          lessons: [
            ["Find the reason people reach out", "Think of your last three clients. What happened just before they contacted you? Use the most common answer to open your next post.", "Example: “Sent a quote and heard nothing back? Here’s the question I ask before I send a price.”"],
            ["Restart a quiet conversation", "Choose one unanswered proposal. Refer to the outcome they wanted and ask a question they can answer in one line.", "“Hi [name], is [goal] still a priority this month, or would it help to revisit it later?”"],
            ["Give a past client a reason to reply", "Pick one completed project. Ask about a specific result before suggesting more work. Record the reply and agree on when to check back.", "“Hi [name], how has [specific change] worked out since we finished? What’s still getting in the way?”"],
          ],
        }
      : {}),
    ...(status === "qualified" ? { invite: id, flow: flow(), times: await openTimes() } : {}),
  });
}

async function openTimes() {
  const { data } = await db().from("ce_slots").select("time").is("lead", null).gt("time", Date.now()).order("time").limit(50);
  return ((data ?? []) as { time: number }[]).map((x) => ({ time: Number(x.time) }));
}

// The applicant-facing half of the reference's /reserve: list open times and book one. Slots are added by staff.
export async function reserve(req: Request) {
  const fail = (error = "Check the details and try again.") => reply({ error }, 400);
  if (req.method !== "POST" || !sameOrigin(req) || !req.headers.get("content-type")?.startsWith("application/json")) return fail();
  const raw = await req.text();
  if (raw.length > 2400) return fail();
  let v: Row;
  try {
    v = JSON.parse(raw);
  } catch {
    return fail();
  }
  if (!v || typeof v !== "object" || typeof v.id !== "string" || !/^[0-9a-f-]{36}$/i.test(v.id)) return fail();
  const t = v.time as number,
    valid = Number.isSafeInteger(t) && t > Date.now() && t < Date.now() + 366 * 86400000;
  const { data: row } = await db().from("ce_requests").select("*").eq("id", v.id).maybeSingle();
  if (!row) return fail();
  if (row.status !== "qualified" || flow()) return fail("Booking is unavailable for this invitation.");
  if (v.action === "times") return reply({ times: await openTimes() });
  if (!valid) return fail();
  const outcome = await saveBooking({ type: "confirmed", eventId: `site:${v.id}:${t}`, booking: crypto.randomUUID(), revision: 1, application: v.id, email: row.email ?? "", startsAt: t, provider: "site", slot: t });
  if (outcome === "taken" || outcome === "repeat") return reply({ error: "That time was taken. Select another opening.", times: await openTimes() }, 409);
  if (outcome !== "applied") return fail("We could not confirm that time. Please try again.");
  after(() => notify(v.id as string, row.details as unknown as Lead, "Schedule"));
  deliver();
  return reply({ ok: true, time: t, eventID: v.id + "-Schedule" });
}
