import "server-only";
import { randomUUID } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { siteUrl } from "./site";
import { getBrand } from "@/lib/brand";
import { brandify } from "./brand-tokens";
import { BATCH_SIZE, sendMany, sendOne, type Outcome, type SendInput } from "@/lib/brevo/api";
import { holdReason, senderAddress } from "@/lib/brevo/config";

export { siteUrl };

// Every email the site sends goes through Brevo here. While delivery is off (or BREVO_KEY is missing) emails are logged
// as skipped, never thrown, so a mail problem can't break the action that triggered it.

export type Mail = {
  to: string;
  subject: string;
  html: string;
  text: string;
  kind: string;
  userId?: string | null;
  ref?: string | null;
  // Bulk mail (announcements) gets a List-Unsubscribe header pointing at notification settings.
  bulk?: boolean;
  // Overrides EMAIL_REPLY_TO, e.g. so a reply to a contact-form message goes to the visitor.
  replyTo?: string;
  noReplyTo?: boolean;
  headers?: Record<string, string>;
  // Marks the message in Brevo so it can be looked up later. Defaults to the kind.
  tag?: string;
  // A UUID. Brevo sends one email per key within 30 minutes.
  idempotencyKey?: string;
};

export const emailConfigured = () => holdReason() === null;
// The sending address. The display name comes from Admin > Settings > Branding (email sender name).
export const emailFromAddress = () => senderAddress();

// Fills the brand tokens ({{brand}}, {{brand_header}}, {{brand_color}}) in the subject and body.
async function prepare(mails: Mail[]): Promise<SendInput[]> {
  const b = await getBrand();
  const brand = { name: b.name, logoUrl: b.logoUrl, accent: b.accent, accentFg: b.accentFg };
  const from = { name: b.emailFromName.replace(/[<>"]/g, "").slice(0, 70), email: senderAddress() };
  return mails.map((m) => ({
    from,
    to: m.to,
    subject: brandify(m.subject, brand, "text"),
    html: brandify(m.html, brand),
    text: brandify(m.text, brand, "text"),
    replyTo: m.noReplyTo ? undefined : m.replyTo || process.env.EMAIL_REPLY_TO || undefined,
    headers: m.bulk ? { "List-Unsubscribe": `<${siteUrl()}/settings/notifications>` } : m.headers,
    tag: m.tag ?? m.kind,
    idempotencyKey: m.idempotencyKey ?? randomUUID(),
  }));
}

type LogRow = { m: Mail; status: "sent" | "failed" | "skipped"; id?: string | null; error?: string | null };

async function log(rows: LogRow[]) {
  if (!rows.length) return;
  await createAdminClient()
    .from("email_log")
    .insert(
      rows.map(({ m, status, id, error }) => ({
        user_id: m.userId ?? null,
        to_email: m.to,
        kind: m.kind,
        subject: m.subject.slice(0, 300),
        status,
        provider_id: id ?? null,
        error: error?.slice(0, 500) ?? null,
        ref: m.ref ?? null,
      })),
    )
    .then(
      () => {},
      () => {},
    );
}

// One quick second try when Brevo is busy or doesn't answer. The idempotency key makes that safe.
async function twice<T>(send: () => Promise<Outcome<T>>) {
  const first = await send();
  if (first.kind !== "temporary" && first.kind !== "unsure") return first;
  await new Promise((r) => setTimeout(r, 800));
  return send();
}

export type SendResult = { ok: boolean; error?: string; id?: string | null; kind?: Outcome["kind"] };

export async function sendEmail(m: Mail): Promise<SendResult> {
  const held = holdReason();
  if (held) {
    await log([{ m, status: "skipped", error: held }]);
    return { ok: false, error: `Email isn't being delivered yet: ${held}.` };
  }
  try {
    const [ready] = await prepare([m]);
    const r = await twice(() => sendOne(ready));
    const id = r.data.messageId ?? null;
    const error = r.kind === "unsure" ? `${r.error}. It may still arrive.` : r.error;
    await log([{ m, status: r.kind === "ok" ? "sent" : "failed", id, error }]);
    return r.kind === "ok" ? { ok: true, id, kind: r.kind } : { ok: false, error: error ?? "Send failed", kind: r.kind };
  } catch (e) {
    await log([{ m, status: "failed", error: e instanceof Error ? e.message : "Send failed" }]);
    return { ok: false, error: "Couldn't reach the email service.", kind: "unsure" };
  }
}

// Bulk mail, in groups that Brevo sends with one request each.
export async function sendBatch(mails: Mail[]) {
  if (!mails.length) return;
  const held = holdReason();
  if (held) return log(mails.map((m) => ({ m, status: "skipped" as const, error: held })));
  for (let i = 0; i < mails.length; i += BATCH_SIZE) {
    const group = mails.slice(i, i + BATCH_SIZE);
    try {
      const ready = await prepare(group);
      const key = randomUUID();
      const r = await twice(() => sendMany(ready, key));
      const ids = r.data.messageIds ?? (r.data.messageId ? [r.data.messageId] : []);
      await log(group.map((m, j) => ({ m, status: r.kind === "ok" ? ("sent" as const) : ("failed" as const), id: ids[j], error: r.error })));
    } catch (e) {
      await log(group.map((m) => ({ m, status: "failed" as const, error: e instanceof Error ? e.message : "Send failed" })));
    }
  }
}

// True when an email of this kind about `ref` went out within the last `minutes`.
export async function sentRecently(kind: string, ref: string, minutes: number) {
  const since = new Date(Date.now() - minutes * 60_000).toISOString();
  const { count } = await createAdminClient().from("email_log").select("id", { count: "exact", head: true }).eq("kind", kind).eq("ref", ref).eq("status", "sent").gte("created_at", since);
  return (count ?? 0) > 0;
}
