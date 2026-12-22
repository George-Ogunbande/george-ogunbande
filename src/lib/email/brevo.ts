import "server-only";

// Brevo (transactional email + contact lists). The key lives only in the server environment (BREVO_API_KEY);
// sender and list default to George's setup: George Ogunbande <george@georgeogunbande.com>, Client Engine list #3.
const API = "https://api.brevo.com/v3";

export const brevoConfigured = () => !!process.env.BREVO_API_KEY;
const sender = () => ({
  name: process.env.BREVO_SENDER_NAME || "George Ogunbande",
  email: process.env.BREVO_SENDER_EMAIL || "george@georgeogunbande.com",
});
const listId = () => Number(process.env.BREVO_LIST_ID) || 3;

async function call(path: string, body: unknown) {
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    headers: { "api-key": process.env.BREVO_API_KEY ?? "", "Content-Type": "application/json", accept: "application/json" },
    body: JSON.stringify(body),
  });
  const json = (await res.json().catch(() => ({}))) as { messageId?: string; message?: string; code?: string };
  return { ok: res.ok, json };
}

export async function brevoSend(m: { to: string; subject: string; html: string; text: string; replyTo?: string; headers?: Record<string, string> }) {
  const { ok, json } = await call("/smtp/email", {
    sender: sender(),
    to: [{ email: m.to }],
    subject: m.subject,
    htmlContent: m.html,
    textContent: m.text,
    ...(m.replyTo ? { replyTo: { email: m.replyTo } } : {}),
    ...(m.headers ? { headers: m.headers } : {}),
  });
  return { ok, id: json.messageId ?? null, error: ok ? null : json.message || "Brevo send failed" };
}

// Adds (or updates) a contact on the Client Engine list. Only call with an explicit marketing opt-in.
export async function brevoAddToList(email: string, firstName: string) {
  if (!brevoConfigured()) return { ok: false, error: "BREVO_API_KEY is not set" };
  const { ok, json } = await call("/contacts", { email, attributes: { FIRSTNAME: firstName }, listIds: [listId()], updateEnabled: true });
  return { ok, error: ok ? null : json.message || "Brevo contact failed" };
}
