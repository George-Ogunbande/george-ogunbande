import "server-only";
import { createHash } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Database, Json } from "@/lib/database.types";
import { mintLink } from "@/lib/client-engine/links";
import { esc, render } from "@/lib/email/layout";
import { sendEmail, type SendResult } from "@/lib/email/send";
import { findSent, getContact, leaveList, saveContact, type Contact, type Outcome } from "./api";
import { alertRecipient, holdReason } from "./config";
import { MAX_TRIES, SCOPE_LIST, alertEmail, backoffMs, guard, plan, type Action, type Scope, type State } from "./routing";

// Delivers the queue (brevo_outbox, migration 0021). Rows are added in the same transaction as the form, booking or
// payment that caused them, then sent here: straight after the request, and every 5 minutes by a scheduled job.
// While delivery is off nothing leaves and every row keeps its place.

type OutboxRow = Database["public"]["Tables"]["brevo_outbox"]["Row"];
type Result = { status: "sent" | "suppressed" | "review"; note?: string | null; providerId?: string | null } | { status: "pending"; note: string; waitMs: number; unsure?: boolean };

// Everything the rules need to know about one contact, read fresh for each row.
async function loadState(row: OutboxRow): Promise<State & { firstName: string | null }> {
  const db = createAdminClient();
  const email = row.contact;
  const booking = (row.payload as { booking?: string } | null)?.booking;
  const [{ data: contact }, { data: consents }, { data: attempts }, { data: apps }, { data: bookings }, { data: paid }, { data: orders }, { data: need }] = await Promise.all([
    db.from("ce_contacts").select("first_name, synced_at, blocked_at").eq("email", email).maybeSingle(),
    db.from("ce_consents").select("scope").eq("email", email).is("revoked_at", null),
    db.from("ce_attempts").select("id, created, finished, stopped").eq("email", email).order("created", { ascending: false }).limit(1),
    db.from("ce_requests").select("kind").eq("email", email).in("kind", ["apply", "apply-free"]),
    db.from("ce_bookings").select("id, revision, status, starts_at").eq("email", email),
    db.from("ce_payments").select("id").eq("email", email).limit(1),
    db.from("orders").select("id, payments!inner(books!inner(slug))").eq("email", email).eq("status", "success").eq("payments.books.slug", "small-money-big-brand").limit(1),
    row.requires ? db.from("brevo_outbox").select("status").eq("key", row.requires).maybeSingle() : Promise.resolve({ data: { status: "sent" } }),
  ]);
  const a = attempts?.[0];
  const b = bookings?.find((x) => x.id === booking);
  const now = Date.now();
  return {
    firstName: contact?.first_name ?? null,
    blocked: !!contact?.blocked_at,
    synced: !!contact?.synced_at,
    consents: (consents ?? []).map((c) => c.scope as Scope),
    attempt: a ? { id: a.id, created: a.created, finished: a.finished !== null, stopped: a.stopped !== null } : null,
    applied: !!apps?.some((x) => x.kind === "apply-free"),
    accelerator: !!apps?.some((x) => x.kind === "apply"),
    paid: !!paid?.length,
    purchased: !!orders?.length,
    booked: !!bookings?.some((x) => x.status === "confirmed" && Date.parse(x.starts_at) > now),
    booking: b ? { id: b.id, revision: b.revision, status: b.status as "confirmed", startsAt: Date.parse(b.starts_at) } : null,
    lists: [],
    unsubscribed: [],
    requirementMet: need?.status === "sent",
  };
}

const later = (tries: number, note: string, unsure = false): Result =>
  tries >= MAX_TRIES ? { status: "review", note: `Stopped after ${tries} tries. ${note}` } : { status: "pending", note, waitMs: backoffMs(tries), unsure };
// Contact changes can be repeated safely, so "unsure" is simply tried again.
const settle = (r: Pick<Outcome, "kind" | "error">, tries: number): Result =>
  r.kind === "ok" ? { status: "sent" } : r.kind === "permanent" ? { status: "review", note: r.error } : later(tries, r.error ?? "No answer from Brevo");

async function run(row: OutboxRow): Promise<Result> {
  const email = row.contact;
  const payload = (row.payload ?? {}) as Record<string, unknown>;
  const checked = { action: row.action as Action, list: row.list, payload, due_at: row.due_at, created_at: row.created_at };
  const mine = await loadState(row);

  // Our own records first. Brevo is only asked about people we may share with it.
  let verdict = guard(checked, mine, Date.now());
  if (!verdict.ok && verdict.wait) return { status: "review", note: "The scorecard results didn't reach Brevo, so follow-up was not started" };
  if (!verdict.ok) return { status: "suppressed", note: verdict.reason };

  if (row.action === "alert") return sendAlert(row, String(payload.application ?? ""));
  if (row.action === "resume_link") return sendResumeLink(row, String(payload.attempt ?? ""), mine.firstName);
  if (row.action === "remove") return settle(await leaveList(email, row.list!), row.tries);

  // Then Brevo's: unsubscribes, blocks and lists that staff changed by hand all count.
  const known: Outcome<Contact | null> = await getContact(email);
  if (known.kind !== "ok") return settle(known, row.tries);
  if (known.data?.blocked) {
    await markBlocked(email, "Unsubscribed or blocked in Brevo");
    return { status: "suppressed", note: "Unsubscribed or blocked in Brevo" };
  }
  verdict = guard(checked, { ...mine, lists: known.data?.listIds ?? [], unsubscribed: known.data?.unsubscribed ?? [] }, Date.now());
  if (!verdict.ok) return { status: "suppressed", note: verdict.reason };

  const attributes: Record<string, string | number> = {};
  // Left out when missing, so the drafts greet the contact with "there".
  if (mine.firstName) attributes.FIRSTNAME = mine.firstName;
  if (payload.resume) attributes.SCORECARD_RESUME_URL = await mintLink(String(payload.attempt));
  if (payload.results) Object.assign(attributes, { SCORECARD_SCORE: Number(payload.score), SCORECARD_PRIORITY: String(payload.priority), SCORECARD_RESUME_URL: "" });
  const saved = await saveContact(email, attributes, row.list ? [row.list] : []);
  if (saved.kind === "ok" || saved.kind === "unsure") {
    await createAdminClient().from("ce_contacts").update({ synced_at: new Date().toISOString() }).eq("email", email).is("synced_at", null);
  }
  return settle(saved, row.tries);
}

// Brevo says this person is unsubscribed, or their address doesn't work: record it, end every permission they had given
// and take them off every opt-in list, so no workflow carries on.
const ALL_SCOPES = Object.keys(SCOPE_LIST) as Scope[];
export async function markBlocked(email: string, reason: string, source = "brevo") {
  const id = `${createHash("sha256").update(email.toLowerCase()).digest("hex").slice(0, 16)}-${new Date().toISOString().slice(0, 10)}`;
  const p = { email, block: reason, revoke: { scopes: ALL_SCOPES, source }, outbox: plan.withdrawn(id, ALL_SCOPES) };
  return createAdminClient().rpc("ce_commit", { p: p as unknown as Json });
}

// Both kinds of email below must go out exactly once. If the last try got no answer, Brevo is asked whether it
// arrived before anything is sent again.
async function once(row: OutboxRow, send: () => Promise<SendResult>): Promise<Result> {
  if (row.unsure) {
    const found = await findSent(row.id);
    if (found) return { status: "sent", providerId: found, note: "Confirmed with Brevo after an unclear send" };
    if (found === undefined) return later(row.tries, "Couldn't check whether the last send arrived", true);
  }
  const r = await send();
  if (r.ok) return { status: "sent", providerId: r.id };
  if (r.kind === "permanent") return { status: "review", note: r.error };
  return later(row.tries, r.error ?? "Send failed", r.kind === "unsure");
}

async function sendAlert(row: OutboxRow, application: string): Promise<Result> {
  const { data } = await createAdminClient().from("ce_requests").select("id, kind, received").eq("id", application).maybeSingle();
  const mail = data && alertEmail(data.kind, data.id, data.received);
  if (!mail) return { status: "review", note: "The application id or received time is missing, so the alert was not sent" };
  const html = `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.6;color:#0a0f1a">${mail.text
    .split("\n\n")
    .map((p) => `<p>${esc(p).replace(/\n/g, "<br>")}</p>`)
    .join("")}</div>`;
  // The recipient is fixed in server settings. Nothing about the applicant is included.
  return once(row, () => sendEmail({ to: alertRecipient(), kind: "application_alert", ref: application, subject: mail.subject, html, text: mail.text, tag: row.id, idempotencyKey: row.id, noReplyTo: true }));
}

async function sendResumeLink(row: OutboxRow, attempt: string, firstName: string | null): Promise<Result> {
  return once(row, async () => {
    const mail = render({
      preheader: "Your saved answers are waiting. This link is private.",
      banner: "confirmation",
      heading: "Your scorecard link",
      greeting: firstName ?? "there",
      blocks: [{ p: "Here is the new private link you asked for. It opens your scorecard where you left off." }, { p: "Keep it to yourself. It works for 30 days." }],
      cta: { label: "Continue my scorecard", url: await mintLink(attempt) },
      reason: "You are receiving this because someone asked for a new scorecard link with this email address. If it wasn't you, you can ignore it.",
    });
    return sendEmail({ to: row.contact, kind: "scorecard_link", ref: row.id, subject: "Your Client Engine Scorecard link", ...mail, tag: row.id, idempotencyKey: row.id });
  });
}

async function finish(row: OutboxRow, r: Result) {
  const patch =
    r.status === "pending"
      ? { status: "pending", note: r.note, unsure: r.unsure ?? false, retry_at: new Date(Date.now() + r.waitMs).toISOString(), locked_at: null }
      : { status: r.status, note: r.note ?? null, provider_id: r.providerId ?? null, unsure: false, retry_at: null, locked_at: null, done_at: new Date().toISOString() };
  await createAdminClient().from("brevo_outbox").update(patch).eq("seq", row.seq).eq("status", "sending");
}

// Works through what is due. Contacts are handled side by side, but each contact's own rows go strictly in order.
export async function dispatchOutbox(budgetMs = 20_000): Promise<{ held?: string; sent: number; suppressed: number; pending: number; review: number }> {
  const count = { sent: 0, suppressed: 0, pending: 0, review: 0 };
  const held = holdReason();
  if (held) return { held, ...count };
  const db = createAdminClient();
  const end = Date.now() + budgetMs;
  while (Date.now() < end) {
    // Small groups keep us under Brevo's limit of 10 contact calls a second.
    const { data: rows, error } = await db.rpc("brevo_claim", { p_limit: 4 });
    if (error || !rows?.length) break;
    await Promise.all(
      rows.map(async (row) => {
        const r = await run(row).catch((e): Result => later(row.tries, e instanceof Error ? e.message.slice(0, 200) : "Unexpected error", row.action === "alert" || row.action === "resume_link"));
        await finish(row, r);
        count[r.status]++;
      }),
    );
  }
  return { ...count };
}
