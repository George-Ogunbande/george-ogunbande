import "server-only";
import { esc } from "@/lib/email/layout";
import { sendEmail } from "@/lib/email/send";
import { getPlatformSettings } from "@/lib/platform";

// Sends the lead's details to the support inbox, so nothing depends on the database being set up.
export async function notifyInbox(opts: { kind: string; subject: string; replyTo: string; rows: [string, string][]; message?: string }) {
  const to = (await getPlatformSettings()).supportEmail || process.env.CONTACT_INBOX;
  if (!to) return false;
  const table = opts.rows.map(([k, v]) => `<tr><td style="padding:4px 16px 4px 0;color:#5f6b80">${esc(k)}</td><td><b>${esc(v)}</b></td></tr>`).join("");
  const res = await sendEmail({
    to,
    replyTo: opts.replyTo,
    kind: opts.kind,
    ref: opts.replyTo,
    subject: opts.subject,
    html: `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.6;color:#0a0f1a"><table style="border-collapse:collapse">${table}</table>${
      opts.message ? `<p style="white-space:pre-wrap;margin-top:16px;padding:16px;border:1px solid #e2e7f0;border-radius:10px">${esc(opts.message)}</p>` : ""
    }<p style="color:#5f6b80;font-size:13px">Reply to this email to answer them directly.</p></div>`,
    text: `${opts.rows.map(([k, v]) => `${k}: ${v}`).join("\n")}${opts.message ? `\n\n${opts.message}` : ""}`,
  });
  return res.ok;
}
