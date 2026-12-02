"use server";
import { headers } from "next/headers";
import { esc } from "@/lib/email/layout";
import { sendEmail, sentRecently } from "@/lib/email/send";
import { getPlatformSettings } from "@/lib/platform";
import type { FormState } from "@/lib/form-state";
import { BOOKING_TYPES, BOOKING_FORMATS } from "@/lib/booking";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Booking form: emails the enquiry to the same inbox as the contact form, tagged [Booking] so it stands out.
export async function sendBookingRequest(_prev: FormState, fd: FormData): Promise<FormState> {
  // Bots fill the hidden field; pretend it worked.
  if (String(fd.get("website") ?? "")) return { ok: "Thanks, your request is on its way." };

  const name = String(fd.get("name") ?? "").trim().slice(0, 100);
  const email = String(fd.get("email") ?? "").trim().toLowerCase().slice(0, 200);
  const organisation = String(fd.get("organisation") ?? "").trim().slice(0, 150);
  const type = BOOKING_TYPES.find((t) => t === fd.get("type")) ?? BOOKING_TYPES[0];
  const format = BOOKING_FORMATS.find((f) => f === fd.get("format")) ?? BOOKING_FORMATS[0];
  const date = String(fd.get("date") ?? "").trim().slice(0, 100);
  const location = String(fd.get("location") ?? "").trim().slice(0, 150);
  const audience = String(fd.get("audience") ?? "").trim().slice(0, 60);
  const message = String(fd.get("message") ?? "").trim().slice(0, 5000);
  if (name.length < 2) return { error: "Please tell us your name." };
  if (!EMAIL.test(email)) return { error: "Please enter a valid email address so we can reply." };
  if (message.length < 20) return { error: "Please tell us a little more about the event or the need." };
  if (await sentRecently("booking", email, 2)) return { error: "We've just received a request from you. Please wait a couple of minutes before sending another." };

  const to = (await getPlatformSettings()).supportEmail || process.env.CONTACT_INBOX;
  if (!to) return { error: "Bookings aren't set up yet. Please try again later." };
  const page = (await headers()).get("referer") ?? "";
  const rows: [string, string][] = [
    ["Name", name],
    ["Email", email],
    ...(organisation ? ([["Organisation", organisation]] as [string, string][]) : []),
    ["Engagement", type],
    ["Format", format],
    ["Date", date || "Not fixed yet"],
    ...(location ? ([["Location", location]] as [string, string][]) : []),
    ...(audience ? ([["Audience size", audience]] as [string, string][]) : []),
  ];
  const res = await sendEmail({
    to,
    replyTo: email,
    kind: "booking",
    ref: email,
    subject: `[Booking] ${type}: ${name}${organisation ? `, ${organisation}` : ""}`,
    html: `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.6;color:#0a0f1a">
<h2 style="margin:0 0 12px">New booking request</h2>
<table style="border-collapse:collapse">${rows.map(([k, v]) => `<tr><td style="padding:4px 16px 4px 0;color:#5f6b80">${k}</td><td><b>${esc(v)}</b></td></tr>`).join("")}</table>
<p style="white-space:pre-wrap;margin-top:16px;padding:16px;border:1px solid #e2e7f0;border-radius:10px">${esc(message)}</p>
<p style="color:#5f6b80;font-size:13px">Reply to this email to answer ${esc(name)} directly.${page ? ` Sent from ${esc(page)}.` : ""}</p></div>`,
    text: `${rows.map(([k, v]) => `${k}: ${v}`).join("\n")}\n\n${message}`,
  });
  if (!res.ok) return { error: "Your request couldn't be sent right now. Please email us directly instead." };
  return { ok: "Thank you. Your request has been received, and we will reply within two working days." };
}
