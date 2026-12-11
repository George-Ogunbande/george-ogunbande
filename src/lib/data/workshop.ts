import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { render } from "@/lib/email/layout";
import { sendEmail } from "@/lib/email/send";
import { siteUrl } from "@/lib/email/site";
import { createAdminClient } from "@/lib/supabase/admin";
import { CE } from "@/lib/client-engine";
import {
  CONTACT_COLUMNS,
  STEPS,
  STEP_BY_NO,
  WORKSHOP_COLUMNS,
  buildEmail,
  isDue,
  missingFor,
  mtDate,
  mtTime,
  type Contact,
  type Workshop,
} from "@/lib/workshop";

// The workshop the landing page, sign-ups and emails use: the newest one that is switched on.
export async function currentWorkshop(): Promise<Workshop | null> {
  const { data, error } = await createAdminClient().from("workshops").select(WORKSHOP_COLUMNS).eq("active", true).order("created_at", { ascending: false }).limit(1).maybeSingle();
  if (error) return null;
  return data;
}

// What the landing, thank-you and offer pages show. Cached; the admin save refreshes it (updateTag("workshop")).
// Without a workshop row (or before the migration is applied) it falls back to the defaults in lib/client-engine.ts.
export async function getCE(): Promise<typeof CE & { startsAt?: string | null }> {
  "use cache";
  cacheTag("workshop");
  cacheLife("hours");
  const w = await currentWorkshop();
  if (!w) return CE;
  return {
    ...CE,
    startsAt: w.starts_at,
    date: w.starts_at ? mtDate(w.starts_at) : CE.date,
    time: w.starts_at ? mtTime(w.starts_at).replace(/ MT$/, "") : CE.time,
    deadline: w.offer_deadline ? `${mtDate(w.offer_deadline)}, ${mtTime(w.offer_deadline)}` : CE.deadline,
    vipUrl: w.vip_url || CE.vipUrl,
    coachingUrl: w.coaching_url || CE.coachingUrl,
    calendarUrl: w.calendar_url || CE.calendarUrl,
    testimonial: w.client_result || CE.testimonial,
  };
}

const unsubscribeUrl = (c: Contact) => `${siteUrl()}/client-engine/unsubscribe?c=${c.id}`;

// Sends one sequence email to one person. The (contact, email number) row is written first and is what stops a second
// send, even when two runs overlap. A failed send gives the claim back so the next run tries again.
export async function sendStep(c: Contact, w: Workshop, no: number): Promise<boolean> {
  const db = createAdminClient();
  const built = buildEmail(no, c, w);
  if (!built) return false;
  const { error: claim } = await db.from("workshop_sends").insert({ contact_id: c.id, email_no: no });
  if (claim) return false; // already sent (23505) or the table isn't there
  const mail = render({
    ...built.content,
    greeting: c.first_name || "there",
    greetingWord: "Yo",
    signoff: "George",
    reason: "You are receiving this because you registered for the Client Engine workshop.",
    unsubscribeUrl: unsubscribeUrl(c),
  });
  const res = await sendEmail({ to: c.email, subject: built.subject, ...mail, kind: `workshop_${no}`, ref: c.id });
  if (!res.ok) {
    await db.from("workshop_sends").delete().eq("contact_id", c.id).eq("email_no", no);
    return false;
  }
  if (no === 13) await db.from("workshop_contacts").update({ nurture: true }).eq("id", c.id);
  return true;
}

// Sends everything that is due for these contacts, skipping what already went out or still waits for workshop details.
async function sendDue(w: Workshop, contacts: Contact[], now: number, deadline: number) {
  const db = createAdminClient();
  const sent = new Map<string, Set<number>>();
  const ids = contacts.map((c) => c.id);
  for (let i = 0; i < ids.length; i += 500) {
    const { data } = await db.from("workshop_sends").select("contact_id, email_no").in("contact_id", ids.slice(i, i + 500));
    for (const r of data ?? []) (sent.get(r.contact_id) ?? sent.set(r.contact_id, new Set()).get(r.contact_id)!).add(r.email_no);
  }
  let count = 0;
  for (const c of contacts) {
    for (const step of STEPS) {
      if (Date.now() > deadline) return count;
      if (sent.get(c.id)?.has(step.no)) continue;
      if (!isDue(step, c, w, now) || missingFor(step, w).length) continue;
      if (await sendStep(c, w, step.no)) count++;
    }
  }
  return count;
}

// The scheduled run (every 10 minutes): works through every switched-on workshop. Stops early when time is short.
export async function runSequence(budgetMs = 45_000) {
  const db = createAdminClient();
  const stop = Date.now() + budgetMs;
  const { data: workshops } = await db.from("workshops").select(WORKSHOP_COLUMNS).eq("active", true);
  let sent = 0;
  for (const w of workshops ?? []) {
    const { data: contacts } = await db.from("workshop_contacts").select(CONTACT_COLUMNS).eq("workshop_id", w.id).is("unsubscribed_at", null).limit(2000);
    sent += await sendDue(w, contacts ?? [], Date.now(), stop);
  }
  return sent;
}

// Right after staff change someone's tags (e.g. a VIP purchase), so "right after buying" is true.
export async function sendDueFor(contactId: string) {
  const db = createAdminClient();
  const { data: c } = await db.from("workshop_contacts").select(CONTACT_COLUMNS).eq("id", contactId).maybeSingle();
  if (!c) return 0;
  const { data: w } = await db.from("workshops").select(WORKSHOP_COLUMNS).eq("id", c.workshop_id).maybeSingle();
  if (!w) return 0;
  return sendDue(w, [c], Date.now(), Date.now() + 20_000);
}

// Registration form: saves the person against the current workshop and sends Email 1. Returns false when there is no
// workshop set up (the form then falls back to its plain confirmation email).
export async function registerForCurrentWorkshop(p: { email: string; first: string; phone: string }): Promise<boolean> {
  const w = await currentWorkshop();
  if (!w) return false;
  const db = createAdminClient();
  const { data: existing } = await db.from("workshop_contacts").select("id").eq("workshop_id", w.id).eq("email", p.email).maybeSingle();
  // Registering again keeps the person's tags; it only refreshes their details and lifts an earlier unsubscribe.
  const fields = { first_name: p.first, phone: p.phone || null, unsubscribed_at: null };
  const { data: c, error } = existing
    ? await db.from("workshop_contacts").update(fields).eq("id", existing.id).select(CONTACT_COLUMNS).single()
    : await db.from("workshop_contacts").insert({ workshop_id: w.id, email: p.email, ...fields }).select(CONTACT_COLUMNS).single();
  if (error || !c) {
    console.error("workshop contact not saved:", error?.message);
    return false;
  }
  if (!existing) await sendStep(c, w, 1);
  return true;
}

export const stepName = (no: number) => STEP_BY_NO.get(no)?.name ?? `Email ${no}`;
