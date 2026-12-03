import "server-only";
import { esc } from "@/lib/email/layout";
import { sendEmail, sentRecently } from "@/lib/email/send";
import { siteUrl } from "@/lib/email/site";
import { getPlatformSettings } from "@/lib/platform";

// Tells the support inbox that a customer wrote in the chat, so nobody has to keep the dashboard open. At most one
// email per conversation every 10 minutes, so a back-and-forth doesn't flood the inbox. Never throws.
export async function emailStaffNewMessage(threadId: string, who: string, subject: string, body: string) {
  try {
    const to = (await getPlatformSettings()).supportEmail || process.env.CONTACT_INBOX;
    if (!to || (await sentRecently("support_staff", threadId, 10))) return;
    const link = `${siteUrl()}/admin/chats/${threadId}`;
    await sendEmail({
      to,
      kind: "support_staff",
      ref: threadId,
      subject: `[Chat] ${subject || "New message"}: ${who}`,
      html: `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.6;color:#0a0f1a">
<h2 style="margin:0 0 12px">New chat message</h2>
<p style="color:#5f6b80;margin:0 0 12px">From <b>${esc(who)}</b></p>
<p style="white-space:pre-wrap;margin:0 0 16px;padding:16px;border:1px solid #e2e7f0;border-radius:10px">${esc(body.slice(0, 2000))}</p>
<p><a href="${link}">Open the conversation</a> to reply.</p></div>`,
      text: `New chat message from ${who}\n\n${body.slice(0, 2000)}\n\nReply: ${link}`,
    });
  } catch (e) {
    console.error("support staff email failed:", e);
  }
}
