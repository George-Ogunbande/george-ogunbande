"use server";
import { redirect } from "next/navigation";
import { esc, render } from "@/lib/email/layout";
import { sendEmail, sentRecently } from "@/lib/email/send";
import { getPlatformSettings } from "@/lib/platform";
import { getBrand } from "@/lib/brand";
import { createAdminClient } from "@/lib/supabase/admin";
import type { FormState } from "@/lib/form-state";
import { registerForCurrentWorkshop } from "@/lib/data/workshop";
import { AVERAGE_SALES, BIGGEST_LEAKS, CE, REVENUE_BANDS, WORKSHOP_BUSINESS_TYPES } from "@/lib/client-engine";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const text = (fd: FormData, key: string, max: number) => String(fd.get(key) ?? "").trim().slice(0, max);
// The chosen option, or null when the visitor skipped the question (the selects start on a blank "Choose one").
const pick = <T extends string>(list: readonly T[], value: FormDataEntryValue | null) => list.find((v) => v === value) ?? null;

// Sends the lead's details to the support inbox, so nothing depends on the database being set up.
async function notifyInbox(opts: { kind: string; subject: string; replyTo: string; rows: [string, string][]; message?: string }) {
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

// Opt-in form on /client-engine: saves the sign-up, tells the inbox, confirms by email, then sends them to the
// thank-you page.
export async function registerForWorkshop(_prev: FormState, fd: FormData): Promise<FormState> {
  // Bots fill the hidden field; send them on as if it worked.
  if (text(fd, "website", 50)) redirect("/client-engine/thank-you");

  const first = text(fd, "first", 60);
  const email = text(fd, "email", 200).toLowerCase();
  const phone = text(fd, "phone", 30);
  const biz = pick(WORKSHOP_BUSINESS_TYPES, fd.get("biz"));
  const revenue = pick(REVENUE_BANDS, fd.get("revenue"));
  // Two separate CASL opt-ins: text reminders (only meaningful with a number) and George's marketing emails.
  const consent = fd.get("consent") === "on";
  const sms = !!phone && fd.get("sms") === "on";
  if (first.length < 2) return { error: "Please tell us your first name." };
  if (!EMAIL.test(email)) return { error: "Please enter a valid email address so we can send your seat." };
  if (!biz || !revenue) return { error: "Please choose your type of business and rough monthly revenue." };
  if (await sentRecently("workshop", email, 2)) redirect("/client-engine/thank-you");

  const db = createAdminClient();
  const { data: existing } = await db.from("subscribers").select("wants_updates").eq("email", email).maybeSingle();
  const { error: saveError } = await db
    .from("subscribers")
    .upsert({ email, first_name: first, wants_updates: consent || !!existing?.wants_updates, source: "client_engine" }, { onConflict: "email" });
  if (saveError) console.error("workshop sign-up not saved:", saveError.message);

  const notified = await notifyInbox({
    kind: "workshop",
    subject: `[Workshop] ${first}, ${biz}`,
    replyTo: email,
    rows: [["First name", first], ["Email", email], ["Mobile", phone || "Not given"], ["Business", biz], ["Monthly revenue", revenue], ["Text reminders", sms ? "Yes, opted in" : "No"], ["Emails from George", consent ? "Yes, opted in" : "No"]],
  });
  // Neither saved nor emailed: the sign-up would be lost, so say so.
  if (saveError && !notified) return { error: "We couldn't save your seat just now. Please try again in a moment." };

  // With a workshop set up in the admin, the sequence takes over: Email 1 goes out now, the rest on schedule.
  if (await registerForCurrentWorkshop({ email, first, phone: sms ? phone : "" })) redirect("/client-engine/thank-you");

  const brand = await getBrand();
  const when = [CE.date, CE.time && `${CE.time} MT`].filter(Boolean).join(" at ");
  const mail = render({
    preheader: "Your seat is saved. Your Zoom link follows before the workshop.",
    banner: "confirmation",
    heading: "Your Client Engine seat",
    greeting: first,
    blocks: [
      { p: when ? `Your seat is saved for the free live workshop: ${when}.` : "Your seat is saved for the free live workshop. We will email the date, time and your Zoom link soon." },
      { p: "Bring two numbers: roughly how many customers you lost last month, and your average sale. We will find your leak together, live." },
      { p: "If you cannot make it live, you still get the replay for 72 hours." },
    ],
    reason: `You are receiving this because you registered for the Client Engine workshop on the ${brand.name} website.`,
  });
  await sendEmail({ to: email, kind: "workshop_confirmation", ref: email, subject: "Your Client Engine seat", ...mail });

  redirect("/client-engine/thank-you");
}

// Application form on /client-engine/offer: emails the application to the inbox and confirms to the applicant.
export async function applyForInstall(_prev: FormState, fd: FormData): Promise<FormState> {
  if (text(fd, "website", 50)) return { ok: "Thank you. Your application has been received." };

  const name = text(fd, "name", 100);
  const email = text(fd, "email", 200).toLowerCase();
  const biz = text(fd, "biz", 200);
  const avg = pick(AVERAGE_SALES, fd.get("avg"));
  const revenue = pick(REVENUE_BANDS, fd.get("revenue"));
  const leak = pick(BIGGEST_LEAKS, fd.get("leak"));
  const goal = text(fd, "goal", 1500);
  if (name.length < 2) return { error: "Please tell us your name." };
  if (!EMAIL.test(email)) return { error: "Please enter a valid email address so we can reply." };
  if (biz.length < 2) return { error: "Please tell us your business name and what you do." };
  if (!avg || !revenue || !leak) return { error: "Please answer the average sale, revenue and biggest leak questions." };
  if (await sentRecently("application", email, 2)) return { error: "We have just received an application from you. Please wait a couple of minutes before sending another." };

  const notified = await notifyInbox({
    kind: "application",
    subject: `[Application] ${name}, ${biz}`,
    replyTo: email,
    rows: [["Name", name], ["Email", email], ["Business", biz], ["Average sale", avg], ["Monthly revenue", revenue], ["Biggest leak", leak]],
    message: goal || undefined,
  });
  if (!notified) return { error: "Your application couldn't be sent right now. Please email us directly instead." };

  const brand = await getBrand();
  const mail = render({
    preheader: "We have your application and will reply after reading it.",
    banner: "confirmation",
    heading: "We have your application",
    greeting: name.split(" ")[0],
    blocks: [
      { p: "Thank you for applying for a founding spot. Every application is read personally." },
      { p: "If it looks like a fit, you will get a link to book a 20-minute call. If it is not, we will say so and point you to what will help." },
    ],
    reason: `You are receiving this because you applied for the Client Engine Install on the ${brand.name} website.`,
  });
  await sendEmail({ to: email, kind: "application_confirmation", ref: email, subject: "We have your Client Engine application", ...mail });

  return { ok: "Thank you. Your application has been received. If it looks like a fit, you will get a link to book a 20-minute call." };
}
