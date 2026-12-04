import "server-only";
import { getBrand } from "@/lib/brand";
import { getPlatformSettings } from "@/lib/platform";
import { esc, render } from "@/lib/email/layout";
import { sendEmail, siteUrl } from "@/lib/email/send";
import { DEFAULT_TIMEZONE, formatWhen, minutesLabel } from "@/lib/scheduling";
import { formatPrice } from "@/lib/format";

export type AppointmentMail = {
  id: string;
  name: string;
  email: string;
  startsAt: string;
  endsAt: string;
  meetingLink: string | null;
  manageToken: string;
  visitorTimezone: string | null;
  notes: string | null;
  title: string;
  ownerTimezone: string;
  // What the booker paid, in minor units; 0 for a free call.
  amountMinor: number;
  currency: string;
};

const manageUrl = (a: AppointmentMail) => `${siteUrl()}/consult/manage/${a.manageToken}`;
const durationOf = (a: AppointmentMail) => minutesLabel(Math.round((Date.parse(a.endsAt) - Date.parse(a.startsAt)) / 60_000));
const whenFor = (a: AppointmentMail) => formatWhen(a.startsAt, a.visitorTimezone || a.ownerTimezone || DEFAULT_TIMEZONE, { withZone: true });
const firstName = (a: AppointmentMail) => a.name.trim().split(/\s+/)[0];

function details(a: AppointmentMail): [string, string][] {
  return [
    ["When", whenFor(a)],
    ["Length", durationOf(a)],
    ...(a.amountMinor > 0 ? ([["Paid", formatPrice(a.amountMinor, a.currency)]] as [string, string][]) : []),
    ...(a.meetingLink ? ([["Join", a.meetingLink]] as [string, string][]) : []),
  ];
}

// Confirmation to the person who booked, and a heads-up to the team inbox.
export async function emailAppointmentBooked(a: AppointmentMail) {
  const brand = await getBrand();
  const who = brand.name.trim().split(/\s+/)[0];
  const confirm = render({
    preheader: `Your call is booked for ${whenFor(a)}.`,
    banner: "confirmation",
    heading: "Your call is booked",
    greeting: firstName(a),
    blocks: [
      { p: `You are booked in with ${who}. The details are below, and the button lets you add it to your calendar, see the joining link or cancel.` },
      ...(a.meetingLink ? [] : [{ p: `The joining details will be sent to you before the call.` }]),
      { p: "If you need to change the time, cancel from that page and pick a new slot." },
    ],
    info: { title: a.title, rows: details(a) },
    cta: { label: "View or manage your booking", url: manageUrl(a) },
    reason: "You are receiving this because you booked a call on our website.",
  });
  await sendEmail({ to: a.email, kind: "appointment_booked", ref: a.id, subject: `Booked: ${a.title}, ${whenFor(a)}`, ...confirm });

  const to = (await getPlatformSettings()).supportEmail || process.env.CONTACT_INBOX;
  if (!to) return;
  const when = formatWhen(a.startsAt, a.ownerTimezone || DEFAULT_TIMEZONE, { withZone: true });
  await sendEmail({
    to,
    replyTo: a.email,
    kind: "appointment_staff",
    ref: a.id,
    subject: `[Call booked] ${a.title}: ${a.name}`,
    html: `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.6;color:#0a0f1a"><h2 style="margin:0 0 12px">New call booked</h2>
<p><b>${esc(a.name)}</b> (${esc(a.email)}) booked <b>${esc(a.title)}</b> for <b>${esc(when)}</b>.</p>
${a.notes ? `<p style="white-space:pre-wrap;padding:14px;border:1px solid #e2e7f0;border-radius:10px">${esc(a.notes)}</p>` : ""}
<p style="color:#5f6b80;font-size:13px">Reply to this email to write to ${esc(a.name)}.</p></div>`,
    text: `${a.name} (${a.email}) booked ${a.title} for ${when}.${a.notes ? `\n\n${a.notes}` : ""}`,
  });
}

export async function emailAppointmentCancelled(a: AppointmentMail, by: "visitor" | "staff") {
  const brand = await getBrand();
  const who = brand.name.trim().split(/\s+/)[0];
  const mail = render({
    preheader: `Your call on ${whenFor(a)} is cancelled.`,
    banner: "confirmation",
    heading: "Your call is cancelled",
    greeting: firstName(a),
    blocks: [
      { p: by === "staff" ? `${who} had to cancel this call. We are sorry for the trouble. You are welcome to pick another time.` : "This call has been cancelled, as you asked. You are welcome to pick another time whenever you like." },
      ...(a.amountMinor > 0 ? [{ p: `Your payment of ${formatPrice(a.amountMinor, a.currency)} will be refunded to the card or account you paid with. Refunds usually reach you within a few working days.` }] : []),
    ],
    info: { title: a.title, rows: [["Was booked for", whenFor(a)]] },
    cta: { label: "Pick a new time", url: `${siteUrl()}/consult` },
    reason: "You are receiving this because a call you booked on our website was cancelled.",
  });
  await sendEmail({ to: a.email, kind: "appointment_cancelled", ref: a.id, subject: `Cancelled: ${a.title}, ${whenFor(a)}`, ...mail });

  // When the visitor cancels, the team inbox hears about it too.
  if (by === "visitor") {
    const to = (await getPlatformSettings()).supportEmail || process.env.CONTACT_INBOX;
    if (!to) return;
    const when = formatWhen(a.startsAt, a.ownerTimezone || DEFAULT_TIMEZONE, { withZone: true });
    await sendEmail({
      to,
      kind: "appointment_staff",
      ref: a.id,
      subject: `[Call cancelled] ${a.title}: ${a.name}`,
      html: `<p style="font-family:system-ui,sans-serif;font-size:15px"><b>${esc(a.name)}</b> (${esc(a.email)}) cancelled <b>${esc(a.title)}</b> on <b>${esc(when)}</b>. The slot is free again.${a.amountMinor > 0 ? ` <b>Refund due: ${esc(formatPrice(a.amountMinor, a.currency))}</b>. Refund it in Paystack, then mark it refunded under Admin, Consulting.` : ""}</p>`,
      text: `${a.name} (${a.email}) cancelled ${a.title} on ${when}. The slot is free again.${a.amountMinor > 0 ? ` Refund due: ${formatPrice(a.amountMinor, a.currency)}. Refund it in Paystack, then mark it refunded under Admin, Consulting.` : ""}`,
    });
  }
}

export async function emailAppointmentReminder(a: AppointmentMail, kind: "day" | "hour") {
  const soon = kind === "hour" ? "starts in about an hour" : "is tomorrow";
  const mail = render({
    preheader: `Your call ${soon}.`,
    banner: "confirmation",
    heading: kind === "hour" ? "Your call starts soon" : "Your call is coming up",
    greeting: firstName(a),
    blocks: [{ p: `A quick reminder that your call ${soon}.` }, ...(a.meetingLink ? [{ p: "The joining link is in the details below." }] : [])],
    info: { title: a.title, rows: details(a) },
    cta: { label: "View your booking", url: manageUrl(a) },
    reason: "You are receiving this because you booked a call on our website.",
  });
  return sendEmail({ to: a.email, kind: `appointment_reminder_${kind}`, ref: a.id, subject: kind === "hour" ? `Starting soon: ${a.title}` : `Tomorrow: ${a.title}, ${whenFor(a)}`, ...mail });
}

// A payment arrived for a time that is no longer held (the hold ran out and someone else took the time).
// The booker is told, and the team inbox is asked to refund.
export async function emailLatePayment(a: AppointmentMail & { amountMinor: number }) {
  const brand = await getBrand();
  const who = brand.name.trim().split(/\s+/)[0];
  const price = formatPrice(a.amountMinor, a.currency);
  const mail = render({
    preheader: "We couldn't keep your time, and your payment will be refunded.",
    banner: "confirmation",
    heading: "We couldn't keep your time",
    greeting: firstName(a),
    blocks: [{ p: `Your payment of ${price} reached us after the time you picked had been released and booked by someone else. It will be refunded in full. You are welcome to pick another time.` }],
    info: { title: a.title, rows: [["Time you picked", whenFor(a)]] },
    cta: { label: "Pick a new time", url: `${siteUrl()}/consult` },
    reason: `You are receiving this because you paid for a call with ${who} on our website.`,
  });
  await sendEmail({ to: a.email, kind: "appointment_late_payment", ref: a.id, subject: `Refund on its way: ${a.title}`, ...mail });
  const to = (await getPlatformSettings()).supportEmail || process.env.CONTACT_INBOX;
  if (!to) return;
  await sendEmail({
    to,
    replyTo: a.email,
    kind: "appointment_staff",
    ref: a.id,
    subject: `[Refund needed] ${a.title}: ${a.name}`,
    html: `<p style="font-family:system-ui,sans-serif;font-size:15px"><b>${esc(a.name)}</b> (${esc(a.email)}) paid <b>${esc(price)}</b> for a call, but the time had already been taken. <b>Refund it in Paystack</b>, then mark it refunded under Admin, Consulting.</p>`,
    text: `${a.name} (${a.email}) paid ${price} for a call, but the time had already been taken. Refund it in Paystack, then mark it refunded under Admin, Consulting.`,
  });
}
