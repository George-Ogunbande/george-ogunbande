"use server";
import { headers } from "next/headers";
import type { SupabaseClient } from "@supabase/supabase-js";
import { esc, render } from "@/lib/email/layout";
import { sendEmail, sentRecently } from "@/lib/email/send";
import { getPlatformSettings } from "@/lib/platform";
import { getBrand } from "@/lib/brand";
import { createAdminClient } from "@/lib/supabase/admin";
import type { FormState } from "@/lib/form-state";
import { BOOKING_TYPES, BOOKING_FORMATS } from "@/lib/booking";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Booking form: saves the request (Admin > Bookings), emails it to the support inbox tagged [Booking], and sends
// the requester a confirmation. The saved row is the source of truth, so a failed email never loses a request.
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

  // A bot can rotate email addresses, so also cap the whole form: a burst of requests in an hour, or the same message
  // sent again within a day, is turned away. Skipped if the table isn't there yet.
  const guard = createAdminClient() as unknown as SupabaseClient;
  const hourAgo = new Date(Date.now() - 3_600_000).toISOString();
  const dayAgo = new Date(Date.now() - 86_400_000).toISOString();
  const [{ count: lastHour }, { count: same }] = await Promise.all([
    guard.from("bookings").select("id", { count: "exact", head: true }).gte("created_at", hourAgo),
    guard.from("bookings").select("id", { count: "exact", head: true }).eq("email", email).eq("message", message).gte("created_at", dayAgo),
  ]);
  if ((lastHour ?? 0) >= 30) return { error: "We're getting a lot of requests right now. Please try again in a little while." };
  if ((same ?? 0) > 0) return { ok: "Thank you. We already have this request and will reply within two working days." };

  // bookings isn't in the generated types yet (migration 0004), so this uses an untyped client. If the table isn't
  // there yet (migration not applied), the request still goes out by email.
  const db = createAdminClient() as unknown as SupabaseClient;
  const { error: saveError } = await db.from("bookings").insert({
    name,
    email,
    organisation: organisation || null,
    engagement: type,
    format,
    event_date: date || null,
    location: location || null,
    audience: audience || null,
    message,
  });
  if (saveError) console.error("bookings insert failed:", saveError.message);
  if (saveError && !to) return { error: "Bookings aren't set up yet. Please try again later." };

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

  let notified = false;
  if (to) {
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
    notified = res.ok;
  }
  // Neither saved nor emailed: the request would be lost, so say so.
  if (saveError && !notified) return { error: "Your request couldn't be sent right now. Please email us directly instead." };

  // Confirmation to the requester. Best effort: the request is already safe.
  const who = (await getBrand()).name.trim().split(/\s+/)[0];
  const confirm = render({
    preheader: "We have your booking request and will reply within two working days.",
    banner: "confirmation",
    heading: "We have your request",
    greeting: name.split(" ")[0],
    blocks: [
      { p: `Thank you for getting in touch about booking ${who}. We will check availability and reply within two working days.` },
      { p: "If it helps to move things along, reply to this email with anything you forgot to include, such as a programme, a budget or a preferred time for a call." },
    ],
    info: {
      title: "Your request",
      rows: [["Engagement", type], ["Format", format], ["Date", date || "Not fixed yet"], ...(location ? ([["Location", location]] as [string, string][]) : [])],
    },
    reason: "You are receiving this because you sent a booking request on our website.",
  });
  await sendEmail({ to: email, kind: "booking_confirmation", ref: email, subject: "We have your booking request", ...confirm });

  return { ok: "Thank you. Your request has been received, and we will reply within two working days." };
}
