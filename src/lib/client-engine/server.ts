import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { intake } from "./intake";

// Server side of the Client Engine funnel, ported from the supplied reference service (api.mjs) to Supabase.
// Same request and response shapes, so the supplied app.js and follow.js run unchanged.

type Row = Record<string, unknown>;
let client: SupabaseClient | null = null;
const db = () =>
  (client ??= createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  }));

const env = () => ({
  BREVO_KEY: process.env.BREVO_API_KEY || process.env.BREVO_KEY || "",
  BREVO_LIST_ID: process.env.BREVO_LIST_ID || "3",
  REMINDER_FROM: process.env.REMINDER_FROM || "george@georgeogunbande.com",
  POSTAL_ADDRESS: process.env.POSTAL_ADDRESS || "",
  REMINDERS_ENABLED: process.env.REMINDERS_ENABLED || "",
  PUBLIC_ORIGIN: process.env.PUBLIC_ORIGIN || "https://georgeogunbande.com",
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
    brevo: !!(e.BREVO_KEY && Number(e.BREVO_LIST_ID)),
    flow: !!flow(),
  };
}
const mailReady = () => {
  const e = env();
  return !!(e.BREVO_KEY && e.REMINDER_FROM && e.POSTAL_ADDRESS && e.REMINDERS_ENABLED === "yes" && /^https:\/\/[a-z0-9.-]+$/i.test(e.PUBLIC_ORIGIN));
};

async function setDispatch(lead: string, event: string, state: string) {
  await db().from("ce_dispatch").upsert({ lead, event, state, updated_at: new Date().toISOString() });
}

type Lead = { email: string; mail?: boolean; ads?: boolean; ua?: string; origin?: string; paid?: number };
async function notify(id: string, d: Lead, event: string) {
  const e = env(),
    cfg = config(),
    mail = event === "Brevo";
  if (mail ? !cfg.brevo || !d.mail : !cfg.meta || !cfg.pixel || !d.ads) return;
  const { data: claimed } = await db().rpc("ce_claim_dispatch", { p_lead: id, p_event: event });
  if (!claimed) return;
  let state = "failed";
  try {
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    let url: string, body: unknown;
    if (mail) {
      url = "https://api.brevo.com/v3/contacts";
      headers["api-key"] = e.BREVO_KEY;
      body = { email: d.email, listIds: [Number(e.BREVO_LIST_ID)], updateEnabled: true };
    } else {
      const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(d.email.toLowerCase()));
      const em = Array.from(new Uint8Array(hash), (b) => b.toString(16).padStart(2, "0")).join("");
      url = "https://graph.facebook.com/" + e.META_VERSION + "/" + cfg.pixel + "/events";
      headers.Authorization = "Bearer " + e.META_TOKEN;
      const web = ["Lead", "SubmitApplication", "Schedule"].includes(event);
      const b: Row = {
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
      if (e.META_TEST_CODE) b.test_event_code = e.META_TEST_CODE;
      body = b;
    }
    const res = await fetch(url, { method: "POST", headers, body: JSON.stringify(body), signal: AbortSignal.timeout(5000) });
    // Brevo answers 204 when the contact already exists and was updated.
    if (res.ok) state = "sent";
  } catch {}
  await setDispatch(id, event, state);
}

const hour = 3600000;
const reminders: [number, string, string][] = [
  [1, "Your Client Engine Scorecard is waiting", "Something came up? Pick up where you left off. Your answers are saved."],
  [24, "Which growth opportunity are you missing?", "Some opportunities start with a new enquiry. Others start with a past client. Finish your scorecard to see where to focus first."],
  [72, "Still want to see your Client Engine score?", "This is your last reminder. Finish the scorecard to find out where you may be losing clients. You can then apply for a free 30-minute session with George."],
];

type Attempt = {
  id: string; token: string; stop: string; email: string; created: number; updated: number; answers: string;
  finished: number | null; stopped: number | null; remind: boolean; batches: string[]; enabled: boolean; recovered: boolean;
};
const one = async (q: PromiseLike<{ data: unknown }>) => ((await q).data as Attempt[] | null)?.[0];

// Reminders are scheduled in Brevo at registration (1, 24 and 72 hours later) and cancelled by batch id on
// completion or opt-out, so no cron job is needed and nothing is sent twice.
async function scheduleEmails(a: Attempt, name: string, email: string) {
  if (!mailReady()) return;
  const e = env();
  for (let i = 0; i < 3; i++) {
    const [hours, subject, message] = reminders[i],
      batchId = a.batches[i];
    let state = "failed";
    try {
      const res = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: { "api-key": e.BREVO_KEY, "Content-Type": "application/json" },
        signal: AbortSignal.timeout(4500),
        body: JSON.stringify({
          sender: { name: "George Ogunbande", email: e.REMINDER_FROM },
          to: [{ email }],
          subject,
          batchId,
          scheduledAt: new Date(a.created + hours * hour).toISOString(),
          textContent: [
            "Hi " + name + ",",
            message,
            "Continue your assessment\n" + e.PUBLIC_ORIGIN + "/scorecard#resume-" + a.token,
            "Keep this link private. It expires 30 days after registration.",
            "George Ogunbande\nThe Client Engine\n" + e.POSTAL_ADDRESS + "\n" + e.REMINDER_FROM,
            "Stop scorecard reminders\n" + e.PUBLIC_ORIGIN + "/scorecard#stop-" + a.stop,
          ].join("\n\n"),
        }),
      });
      if (res.ok) state = "scheduled";
    } catch {}
    await setDispatch(a.id, "Reminder " + hours + "h", state);
  }
  const current = await one(db().from("ce_attempts").select("*").eq("id", a.id));
  if (current && (current.stopped || current.finished)) await cancelEmails(a);
}

async function cancelEmails(a: Attempt) {
  const e = env();
  const { data } = await db()
    .from("ce_dispatch")
    .select("event")
    .eq("lead", a.id)
    .in("state", ["scheduled", "cancel failed", "failed"])
    .like("event", "Reminder %");
  let ok = true;
  await Promise.all(
    ((data ?? []) as { event: string }[]).map(async ({ event }) => {
      const i = reminders.findIndex(([h]) => event === "Reminder " + h + "h");
      if (i < 0) return;
      let state = "cancel failed";
      try {
        if (e.BREVO_KEY) {
          const res = await fetch("https://api.brevo.com/v3/smtp/email/" + a.batches[i], {
            method: "DELETE",
            headers: { "api-key": e.BREVO_KEY },
            signal: AbortSignal.timeout(5000),
          });
          if (res.ok || res.status === 404) state = "closed";
        }
      } catch {}
      if (state === "cancel failed") ok = false;
      await setDispatch(a.id, event, state);
    }),
  );
  return ok;
}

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
  const now = Date.now(),
    origin = originOf(req);
  if (v.action === "register") {
    const name = typeof v.name === "string" ? v.name.trim() : "",
      email = typeof v.email === "string" ? v.email.trim().toLowerCase() : "";
    if (!name || name.length > 80 || /[\r\n<>]/.test(name) || email.length > 140 || !/^\S+@[^@\s]+\.[^@\s]+$/.test(email)) return fail();
    const a: Attempt = {
      id: crypto.randomUUID(), token: crypto.randomUUID(), stop: crypto.randomUUID(), email, created: now, updated: now,
      answers: "[]", finished: null, stopped: null, remind: v.remind === true, batches: reminders.map(() => crypto.randomUUID()),
      enabled: false, recovered: false,
    };
    const d = {
      name, email, mail: false, ads: v.ads === true && !!config().pixel,
      ua: v.ads === true ? req.headers.get("user-agent")?.slice(0, 300) : undefined, origin: origin + "/", consentVersion: 1,
    };
    a.enabled = a.remind && mailReady() && origin === env().PUBLIC_ORIGIN;
    const { data: added, error } = await db().rpc("ce_register", {
      p_id: a.id, p_token: a.token, p_stop: a.stop, p_email: email, p_now: now, p_remind: a.remind, p_batches: a.batches, p_enabled: a.enabled,
    });
    if (error) return fail("We could not save your details. Please try again.", 500);
    if (!added) return fail("Please use your existing link or try again later.", 429);
    const { error: rErr } = await db()
      .from("ce_requests")
      .insert({ id: a.id, kind: "registration", name, email, source: String(v.source || "direct").slice(0, 70), details: d });
    if (rErr) return fail("We could not save your details. Please try again.", 500);
    // A newer registration replaces older unfinished ones for the same email, so reminders never double up.
    const { data: older } = await db()
      .from("ce_attempts")
      .select("*")
      .eq("email", email)
      .neq("id", a.id)
      .is("finished", null)
      .is("stopped", null)
      .gt("created", now - 74 * hour);
    for (const old of (older ?? []) as Attempt[]) {
      await db().from("ce_attempts").update({ stopped: now }).eq("id", old.id);
      await cancelEmails(old);
    }
    await Promise.all([notify(a.id, d, "Lead"), a.enabled && scheduleEmails(a, name, email)]);
    return reply({ ok: true, token: a.token, eventID: a.id + "-Lead", remind: a.remind, enabled: a.enabled, answers: [] });
  }
  const uuid = /^[0-9a-f-]{36}$/i;
  if (v.action === "stop" && typeof v.stop === "string") {
    if (!uuid.test(v.stop)) return fail("Invalid link.", 404);
    const a = await one(db().from("ce_attempts").select("*").eq("stop", v.stop));
    if (!a) return fail("Invalid link.", 404);
    await db().from("ce_attempts").update({ stopped: now }).eq("id", a.id);
    return reply({ ok: true, cancelled: await cancelEmails(a) });
  }
  if (typeof v.token !== "string" || !uuid.test(v.token)) return fail();
  const a = await one(db().from("ce_attempts").select("*").eq("token", v.token).gt("created", now - 30 * 24 * hour));
  if (!a) return fail("This private link has expired or is invalid.", 404);
  const answers: number[] = JSON.parse(a.answers);
  const info = () => ({ ok: true, answers, remind: !!a.remind && !a.stopped, enabled: !!a.enabled });
  if (v.action === "resume") return reply(info());
  if (v.action === "optout") {
    await db().from("ce_attempts").update({ stopped: now }).eq("id", a.id);
    return reply({ ok: true, cancelled: await cancelEmails(a) });
  }
  const index = v.index as number,
    value = v.value as number;
  if (v.action !== "answer" || !Number.isInteger(index) || index < 0 || index > 11 || index > answers.length || ![0, 1, 2].includes(value))
    return fail();
  if (a.finished) return reply(info());
  answers[index] = value;
  const end = answers.length === 12;
  // Compare-and-set on the saved answers: a second tab or a double click cannot overwrite or duplicate progress.
  const { data: changed } = await db()
    .from("ce_attempts")
    .update({ recovered: now - a.updated >= hour ? true : a.recovered, answers: JSON.stringify(answers), updated: now, finished: end ? now : null })
    .eq("id", a.id)
    .eq("answers", a.answers)
    .is("finished", null)
    .select("id");
  if (!changed?.length) return fail("Progress changed in another tab. Reload to continue.", 409);
  if (end) {
    const scores = [0, 4, 8].map((i) => answers.slice(i, i + 4).reduce((x, y) => x + y, 0));
    const { data: r } = await db().from("ce_requests").select("details").eq("id", a.id).single();
    await db()
      .from("ce_requests")
      .update({ details: { ...((r?.details as Row) ?? {}), scores } })
      .eq("id", a.id);
    await cancelEmails(a);
  }
  return reply(info());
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
  const status = dup?.status || result?.status || "new",
    id = dup?.id || crypto.randomUUID(),
    origin = originOf(req);
  const d = {
    ...obj, email: obj.email, scores, result, mail: v.mail === "on", ads: v.ads === true && !!config().pixel, origin: origin + "/",
    ua: v.ads === true ? req.headers.get("user-agent")?.slice(0, 300) : undefined,
  };
  if (!dup) {
    const { error } = await db()
      .from("ce_requests")
      .insert({ id, kind, name: obj.name, email: obj.email, source: String(v.source || "direct").slice(0, 70), details: d, status });
    if (error) return fail(500);
  }
  const event = app ? "SubmitApplication" : "Lead";
  await Promise.all([notify(id, d, event), notify(id, d, "Brevo"), status === "qualified" && notify(id, d, "QualifiedLead")]);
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
  const { data: booked } = await db().from("ce_slots").update({ lead: v.id }).eq("time", t).is("lead", null).select("time");
  if (!booked?.length) return reply({ error: "That time was taken. Select another opening.", times: await openTimes() }, 409);
  await db().from("ce_requests").update({ status: "booked" }).eq("id", v.id).eq("status", "qualified");
  await notify(v.id, row.details as Lead, "Schedule");
  return reply({ ok: true, time: t, eventID: v.id + "-Schedule" });
}
