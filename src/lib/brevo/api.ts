import "server-only";
import { brevoApi, brevoKey } from "./config";

// Calls to Brevo's API, with each outcome sorted by what to do next:
//   ok         done
//   temporary  Brevo is busy or limiting us: safe to try again later
//   unsure     no answer came back, so the call may or may not have gone through
//   permanent  Brevo refused it: a person needs to look
export type Outcome<T = Record<string, unknown>> = { kind: "ok" | "temporary" | "unsure" | "permanent"; status: number; data: T; error: string | null };

export async function brevo<T = Record<string, unknown>>(method: "GET" | "POST" | "PUT" | "DELETE", path: string, body?: unknown, timeoutMs = 10_000): Promise<Outcome<T>> {
  let res: Response;
  try {
    res = await fetch(`${brevoApi()}${path}`, {
      method,
      headers: { "api-key": brevoKey(), accept: "application/json", ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
      cache: "no-store",
    });
  } catch {
    return { kind: "unsure", status: 0, data: {} as T, error: "No answer from Brevo" };
  }
  const data = (await res.json().catch(() => ({}))) as T & { message?: string; code?: string };
  if (res.ok) return { kind: "ok", status: res.status, data, error: null };
  const error = `Brevo ${res.status}: ${data.message || data.code || "request refused"}`.slice(0, 300);
  // A gateway error can arrive after Brevo accepted the call, so it counts as unsure.
  const kind = res.status === 408 || res.status === 425 || res.status === 429 || res.status === 503 ? "temporary" : res.status >= 500 ? "unsure" : "permanent";
  return { kind, status: res.status, data, error };
}

export type SendInput = {
  from: { name: string; email: string };
  to: string;
  subject: string;
  html?: string;
  text: string;
  replyTo?: string;
  headers?: Record<string, string>;
  tag?: string;
  // Brevo processes one request per key within 30 minutes. Must be a UUID.
  idempotencyKey?: string;
};

// Brevo reads {{ }} and {% %} in the content as its own template language, so anything a visitor typed is made inert.
const inertHtml = (s: string) => s.replace(/\{(?=[{%])/g, "&#123;");
const inertText = (s: string) => s.replace(/\{(?=[{%])/g, "{ ");

const version = (m: SendInput) => ({
  to: [{ email: m.to }],
  subject: inertText(m.subject),
  ...(m.html ? { htmlContent: inertHtml(m.html) } : {}),
  textContent: inertText(m.text),
  ...(m.replyTo ? { replyTo: { email: m.replyTo } } : {}),
});

export async function sendOne(m: SendInput) {
  const headers = { ...m.headers, ...(m.idempotencyKey ? { idempotencyKey: m.idempotencyKey } : {}) };
  const r = await brevo<{ messageId?: string; code?: string }>("POST", "/smtp/email", {
    sender: m.from,
    ...version(m),
    ...(m.tag ? { tags: [m.tag] } : {}),
    ...(Object.keys(headers).length ? { headers } : {}),
  });
  // The same key within 30 minutes means the first request did arrive.
  if (r.kind === "permanent" && m.idempotencyKey && r.data.code === "duplicate_parameter") return { ...r, kind: "ok" as const, error: null };
  return r;
}

// Up to 1000 different messages in one request. They share the sender and headers.
export const BATCH_SIZE = 500;
export async function sendMany(mails: SendInput[], idempotencyKey: string) {
  const [first] = mails;
  const r = await brevo<{ messageIds?: string[]; messageId?: string; code?: string }>(
    "POST",
    "/smtp/email",
    {
      sender: first.from,
      subject: inertText(first.subject),
      htmlContent: inertHtml(first.html || first.text),
      textContent: inertText(first.text),
      messageVersions: mails.map(version),
      ...(first.tag ? { tags: [first.tag] } : {}),
      headers: { ...first.headers, idempotencyKey },
    },
    30_000,
  );
  return r.kind === "permanent" && r.data.code === "duplicate_parameter" ? { ...r, kind: "ok" as const, error: null } : r;
}

// Looks up whether a tagged message was accepted: its id, null when Brevo has no record of it, undefined when unknown.
export async function findSent(tag: string): Promise<string | null | undefined> {
  const r = await brevo<{ events?: { messageId?: string }[] }>("GET", `/smtp/statistics/events?days=2&limit=1&tags=${encodeURIComponent(JSON.stringify([tag]))}`);
  if (r.kind !== "ok") return undefined;
  return r.data.events?.[0]?.messageId ?? null;
}

export type Contact = { listIds: number[]; unsubscribed: number[]; blocked: boolean };
// null: Brevo doesn't have this contact.
export async function getContact(email: string): Promise<Outcome<Contact | null>> {
  const r = await brevo<{ listIds?: number[]; listUnsubscribed?: number[] | null; emailBlacklisted?: boolean }>("GET", `/contacts/${encodeURIComponent(email)}?identifierType=email_id`);
  if (r.status === 404) return { kind: "ok", status: 404, data: null, error: null };
  return { ...r, data: r.kind === "ok" ? { listIds: r.data.listIds ?? [], unsubscribed: r.data.listUnsubscribed ?? [], blocked: r.data.emailBlacklisted === true } : null };
}

// Creates or updates a contact and adds it to lists. Never touches the unsubscribed flag.
export const saveContact = (email: string, attributes: Record<string, string | number>, listIds: number[] = []) =>
  brevo("POST", "/contacts", { email, updateEnabled: true, ...(Object.keys(attributes).length ? { attributes } : {}), ...(listIds.length ? { listIds } : {}) });

export async function leaveList(email: string, list: number) {
  const r = await brevo("PUT", `/contacts/${encodeURIComponent(email)}?identifierType=email_id`, { unlinkListIds: [list] });
  // Not in Brevo means there was nothing to leave.
  return r.status === 404 ? { ...r, kind: "ok" as const, error: null } : r;
}
