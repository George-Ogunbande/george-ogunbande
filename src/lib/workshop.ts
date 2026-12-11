// Client Engine workshop: the 13-email sequence as data. Who gets which email, when, and what it says.
// No database or network here, so the schedule can be read (and tested) on its own. lib/data/workshop.ts runs it.
import type { EmailContent } from "@/lib/email/layout";

export type Workshop = {
  id: string;
  title: string;
  active: boolean;
  starts_at: string | null;
  ends_at: string | null;
  zoom_url: string | null;
  vip_zoom_url: string | null;
  calendar_url: string | null;
  replay_url: string | null;
  replay_ends_at: string | null;
  offer_deadline: string | null;
  vip_url: string | null;
  coaching_url: string | null;
  strategy_call_url: string | null;
  script_kit_url: string | null;
  ebook_url: string | null;
  guarantee_count: number;
  client_result: string | null;
  attendance_final: boolean;
};

export type Contact = {
  id: string;
  workshop_id: string;
  email: string;
  first_name: string;
  phone: string | null;
  registered_at: string;
  vip: boolean;
  vip_at: string | null;
  attended: boolean;
  coaching: boolean;
  nurture: boolean;
  unsubscribed_at: string | null;
};

export const WORKSHOP_COLUMNS =
  "id, title, active, starts_at, ends_at, zoom_url, vip_zoom_url, calendar_url, replay_url, replay_ends_at, offer_deadline, vip_url, coaching_url, strategy_call_url, script_kit_url, ebook_url, guarantee_count, client_result, attendance_final";
export const CONTACT_COLUMNS = "id, workshop_id, email, first_name, phone, registered_at, vip, vip_at, attended, coaching, nurture, unsubscribed_at";

// ---------- Times (everything the audience sees is Mountain Time) ----------

export const TZ = "America/Denver";
const HOUR = 3_600_000;
const MIN = 60_000;
const ms = (iso: string | null) => (iso ? new Date(iso).getTime() : NaN);

const dateFmt = new Intl.DateTimeFormat("en-US", { timeZone: TZ, weekday: "long", month: "long", day: "numeric" });
const timeFmt = new Intl.DateTimeFormat("en-US", { timeZone: TZ, hour: "numeric", minute: "2-digit" });
export const mtDate = (iso: string) => dateFmt.format(new Date(iso));
export const mtTime = (iso: string) => `${timeFmt.format(new Date(iso))} MT`;
export const mtWhen = (iso: string) => `${mtDate(iso)} at ${mtTime(iso)}`;

// "2026-12-18T18:00" typed in Mountain Time (a datetime-local box) -> the real instant, and back.
export function mtToIso(local: string): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(local);
  if (!m) return null;
  const [y, mo, d, h, mi] = m.slice(1).map(Number);
  const asUtc = Date.UTC(y, mo - 1, d, h, mi);
  const offsetAt = (t: number) => {
    const parts = Object.fromEntries(
      new Intl.DateTimeFormat("en-US", { timeZone: TZ, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
        .formatToParts(new Date(t))
        .map((p) => [p.type, p.value]),
    );
    return Date.UTC(+parts.year, +parts.month - 1, +parts.day, +parts.hour, +parts.minute) - t;
  };
  let t = asUtc - offsetAt(asUtc);
  t = asUtc - offsetAt(t);
  const date = new Date(t);
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

export function isoToMtLocal(iso: string | null): string {
  if (!iso) return "";
  const p = Object.fromEntries(
    new Intl.DateTimeFormat("en-US", { timeZone: TZ, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
      .formatToParts(new Date(iso))
      .map((x) => [x.type, x.value]),
  );
  return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
}

// ---------- Prices ----------

export const VIP_PRICE = 37;
export const COACHING_PRICE = 497;
export const COACHING_REGULAR = 697;
export const COACHING_VIP_PRICE = COACHING_PRICE - VIP_PRICE; // $460: the VIP $37 is credited
const price = (c: Contact) => `$${c.vip ? COACHING_VIP_PRICE : COACHING_PRICE}`;

// ---------- The schedule ----------

type Fields = (keyof Workshop)[];
export type Step = {
  no: number;
  name: string;
  // Who gets it, in plain words (shown in the admin).
  to: string;
  // Needs staff to have marked attendance as final first (emails 8 to 13).
  afterWorkshop?: boolean;
  // Workshop details the email can't go out without. It waits (it never goes out with a raw [PLACEHOLDER]).
  needs: Fields;
  applies: (c: Contact) => boolean;
  // The email is due from this moment, and stops being sent after `until` (so a late run never sends stale mail).
  due: (c: Contact, w: Workshop) => number;
  until: (c: Contact, w: Workshop) => number;
};

const start = (w: Workshop) => ms(w.starts_at);
// The workshop's end: set in the admin, otherwise two hours after the start (the landing page says "2 hours").
const end = (w: Workshop) => (w.ends_at ? ms(w.ends_at) : start(w) + 2 * HOUR);
const deadline = (w: Workshop) => ms(w.offer_deadline);
const replayEnd = (w: Workshop) => ms(w.replay_ends_at);
const registered = (c: Contact) => ms(c.registered_at);
const FAR = 365 * 24 * HOUR;

export const STEPS: Step[] = [
  { no: 1, name: "Registration confirmation", to: "Everyone, right after the form", needs: [], applies: () => true, due: (c) => registered(c), until: (c, w) => Math.min(start(w) || Infinity, registered(c) + 2 * 24 * HOUR) },
  { no: 2, name: "VIP welcome", to: "VIP buyers, right after buying", needs: ["script_kit_url", "ebook_url", "vip_zoom_url"], applies: (c) => c.vip, due: (c) => ms(c.vip_at) || registered(c), until: (c) => (ms(c.vip_at) || registered(c)) + 3 * 24 * HOUR },
  { no: 3, name: "VIP reminder", to: "Not VIP, 24 hours after registering", needs: ["vip_url", "starts_at"], applies: (c) => !c.vip, due: (c) => registered(c) + 24 * HOUR, until: (_c, w) => start(w) - 24 * HOUR },
  { no: 4, name: "VIP last call", to: "Not VIP, the day before", needs: ["vip_url", "starts_at"], applies: (c) => !c.vip, due: (_c, w) => start(w) - 24 * HOUR, until: (_c, w) => start(w) - 12 * HOUR },
  { no: 5, name: "Day before", to: "Everyone, 24 hours before", needs: ["starts_at", "zoom_url"], applies: () => true, due: (_c, w) => start(w) - 24 * HOUR, until: (_c, w) => start(w) - 12 * HOUR },
  { no: 6, name: "One hour before", to: "Everyone, 60 minutes before", needs: ["starts_at", "zoom_url"], applies: () => true, due: (_c, w) => start(w) - 60 * MIN, until: (_c, w) => start(w) - 30 * MIN },
  { no: 7, name: "We're live", to: "Everyone, at start time", needs: ["starts_at", "zoom_url"], applies: () => true, due: (_c, w) => start(w), until: (_c, w) => start(w) + 20 * MIN },
  { no: 8, name: "Replay + offer", to: "Attended, 1 hour after", afterWorkshop: true, needs: ["replay_url", "coaching_url", "offer_deadline", "ends_at"], applies: (c) => c.attended && !c.coaching, due: (_c, w) => end(w) + HOUR, until: (_c, w) => deadline(w) },
  { no: 9, name: "The question I got most", to: "Attended, not bought, 24 hours after", afterWorkshop: true, needs: ["coaching_url", "offer_deadline", "ends_at"], applies: (c) => c.attended && !c.coaching, due: (_c, w) => end(w) + 24 * HOUR, until: (_c, w) => deadline(w) },
  { no: 10, name: "Last call", to: "Attended, not bought, 4 hours before the deadline", afterWorkshop: true, needs: ["coaching_url", "offer_deadline"], applies: (c) => c.attended && !c.coaching, due: (_c, w) => deadline(w) - 4 * HOUR, until: (_c, w) => deadline(w) },
  { no: 11, name: "You missed it (replay)", to: "Didn't attend, 1 hour after", afterWorkshop: true, needs: ["replay_url", "replay_ends_at", "coaching_url", "offer_deadline", "ends_at"], applies: (c) => !c.attended && !c.coaching, due: (_c, w) => end(w) + HOUR, until: (_c, w) => Math.min(replayEnd(w), deadline(w)) },
  { no: 12, name: "Replay coming down", to: "Didn't attend and not VIP, 12 hours before the replay ends", afterWorkshop: true, needs: ["replay_url", "replay_ends_at", "coaching_url"], applies: (c) => !c.attended && !c.coaching && !c.vip, due: (_c, w) => replayEnd(w) - 12 * HOUR, until: (_c, w) => replayEnd(w) },
  { no: 13, name: "Done-with-you invite", to: "Everyone who didn't buy, 1 day after the offer closes", afterWorkshop: true, needs: ["strategy_call_url", "offer_deadline"], applies: (c) => !c.coaching, due: (_c, w) => deadline(w) + 24 * HOUR, until: (_c, w) => deadline(w) + 10 * 24 * HOUR },
];

export const STEP_BY_NO = new Map(STEPS.map((s) => [s.no, s]));

const FIELD_LABEL: Partial<Record<keyof Workshop, string>> = {
  starts_at: "start time",
  ends_at: "end time",
  zoom_url: "Zoom link",
  vip_zoom_url: "VIP Zoom link",
  replay_url: "replay link",
  replay_ends_at: "replay end time",
  offer_deadline: "offer deadline",
  vip_url: "VIP checkout link",
  coaching_url: "coaching checkout link",
  strategy_call_url: "strategy call link",
  script_kit_url: "Script Kit link",
  ebook_url: "ebook link",
};

// Details a step is still waiting for ("Zoom link", "offer deadline"), or [] when it can go.
export const missingFor = (step: Step, w: Workshop) => step.needs.filter((k) => !w[k]).map((k) => FIELD_LABEL[k] ?? String(k));

// Is this email due for this contact right now? (Not whether it was already sent; the caller checks that.)
export function isDue(step: Step, c: Contact, w: Workshop, now: number) {
  if (c.unsubscribed_at) return false;
  if (step.afterWorkshop && !w.attendance_final) return false;
  if (step.no !== 1 && !w.starts_at) return false;
  if (!step.applies(c)) return false;
  const due = step.due(c, w);
  const until = step.until(c, w);
  if (!Number.isFinite(due)) return false;
  // Offer and replay emails run until their deadline; if that isn't set the step is "blocked", not "late".
  const stop = Number.isFinite(until) ? until : due + FAR;
  return now >= due && now < stop;
}

// ---------- The emails ----------

type Built = { subject: string; content: Omit<EmailContent, "reason" | "unsubscribeUrl" | "greeting" | "greetingWord" | "signoff"> };

const links = (...l: ([string, string | null | undefined] | false)[]) => ({ links: l.filter((x): x is [string, string] => !!x && !!x[1]).map(([label, url]) => ({ label, url })) });

export function buildEmail(no: number, c: Contact, w: Workshop): Built | null {
  const when = w.starts_at ? `${mtDate(w.starts_at)} at ${mtTime(w.starts_at)}` : "";
  const time = w.starts_at ? mtTime(w.starts_at) : "";
  const dl = w.offer_deadline ? mtWhen(w.offer_deadline) : "";
  const coachingPrice = price(c);
  const CTA_COACHING = w.coaching_url ? { label: "Join Client Engine Coaching", url: w.coaching_url } : undefined;
  const CTA_VIP = w.vip_url ? { label: "Upgrade to VIP", url: w.vip_url } : undefined;
  const banner = "confirmation";

  switch (no) {
    case 1:
      return {
        subject: "You're in. Here's your Client Engine link",
        content: {
          preheader: "Save this email. Your Zoom link is inside.",
          banner,
          heading: "You're in. Here's your Client Engine link",
          blocks: [
            { p: "Your seat for the Client Engine workshop is saved." },
            ...(when ? [{ p: `When: ${when}` }] : [{ p: "We'll email the date, time and Zoom link as soon as they're set." }]),
            links(["Where", w.zoom_url], ["Add it to your calendar", w.calendar_url]),
            { p: "Before we meet, grab two numbers:" },
            { list: ["How many empty slots you had last week", "Your average price per service"] },
            { p: "We'll use them live to find exactly where your money is leaking." },
            { p: "One more thing. The free replay is only up for 72 hours. If you want to keep it, plus a live hot seat where I look at your business, check out the VIP Pass:" },
            links(["VIP Pass", w.vip_url]),
            { p: "P.S. Reply to this email with the kind of business you run. I read every one, and it helps me shape the session." },
          ].filter((b) => !("links" in b) || b.links.length > 0),
        },
      };
    case 2:
      return {
        subject: "You're VIP. Here's everything",
        content: {
          preheader: "Your Script Kit, your book and your hot seat link.",
          banner,
          heading: "You're VIP. Here's everything",
          blocks: [
            { p: "You're in the VIP room. Here's what's yours:" },
            links(["Script Kit", w.script_kit_url], ["Small Money Big Brand ebook", w.ebook_url], ["VIP hot seat (right after the workshop, same day)", w.vip_zoom_url]),
            { p: "Your replay and slides are sent after the workshop, and they don't expire." },
            { p: "To get picked for a hot seat, reply to this email with three things: your business type, your empty slots last week, and your average price. I'll review as many businesses as time allows." },
            { p: "Talk soon." },
          ],
        },
      };
    case 3:
      return {
        subject: "The part of the workshop most people miss",
        content: {
          preheader: "Everyone gets the system. VIPs get it applied.",
          banner,
          heading: "The part of the workshop most people miss",
          blocks: [
            { p: "Quick one. In the workshop I'll show everyone the Client Engine." },
            { p: "But knowing the system and fitting it to your chair are two different things. That's what the VIP hot seat is for: 30 minutes after the workshop where I look at real businesses, live." },
            { p: "VIP also gets you:" },
            { list: ["The replay and slides to keep (the free replay ends after 72 hours)", "The Script Kit: no-show, rebooking, win-back and DM texts, ready to copy", "My book, Small Money Big Brand"] },
            { p: `It's $${VIP_PRICE}. Less than one haircut. One rebooked regular pays for it.` },
          ],
          cta: CTA_VIP,
        },
      };
    case 4:
      return {
        subject: "VIP closes when we go live",
        content: {
          preheader: "Last chance for the hot seat.",
          banner,
          heading: "VIP closes when we go live",
          blocks: [
            { p: `Tomorrow at ${time}, the VIP Pass closes. Once we go live, it's gone.` },
            { p: "If you want me looking at your numbers on the hot seat, and the replay to keep, this is the last chance." },
            { p: "Either way, see you tomorrow. Bring your two numbers." },
          ],
          cta: CTA_VIP,
        },
      };
    case 5:
      return {
        subject: "Tomorrow: let's find your leak",
        content: {
          preheader: `${time}. Bring two numbers.`,
          banner,
          heading: "Tomorrow: let's find your leak",
          blocks: [
            { p: `We go live tomorrow at ${time}.` },
            links(["Join on Zoom", w.zoom_url]),
            { p: "Show up live. Live attendees get a bonus I only share on the call." },
            { p: "Bring your empty slots from last week and your average price. You'll leave knowing exactly how much empty chairs cost you, and how to fix it." },
          ],
        },
      };
    case 6:
      return {
        subject: "We start in 1 hour",
        content: {
          preheader: "Grab a coffee and your two numbers.",
          banner,
          heading: "We start in 1 hour",
          blocks: [{ p: "We start in one hour." }, links(["Join here", w.zoom_url])],
          cta: w.zoom_url ? { label: "Join the workshop", url: w.zoom_url } : undefined,
        },
      };
    case 7:
      return {
        subject: "We're live right now",
        content: {
          preheader: "Jump in. We're starting with the 3 texts.",
          banner,
          heading: "We're live right now",
          blocks: [{ p: "We're live. Jump in." }],
          cta: w.zoom_url ? { label: "Join now", url: w.zoom_url } : undefined,
        },
      };
    case 8:
      return {
        subject: "Your replay + the next step",
        content: {
          preheader: "The workshop price is open for 48 hours.",
          banner,
          heading: "Your replay + the next step",
          blocks: [
            { p: "Thank you for showing up. Here's the replay:" },
            links(["Replay", w.replay_url]),
            { p: "You've seen the system. If you want to install it with me checking your work, that's Client Engine Coaching:" },
            { list: ["The 5-Day Client Engine course", "4 weekly live group coaching calls", "The Script Kit and the barber & salon module", "Bonuses: The Slow Tuesday Fix and the AI Prompt Pack"] },
            { p: c.vip ? `Workshop price: ${coachingPrice} (your $${VIP_PRICE} VIP is credited; regular $${COACHING_REGULAR}), open until ${dl}.` : `Workshop price: ${coachingPrice} (regular $${COACHING_REGULAR}), open until ${dl}.` },
          ],
          cta: CTA_COACHING,
        },
      };
    case 9:
      return {
        subject: `"Will this work for a one-chair business?"`,
        content: {
          preheader: "Short answer: that's who it's built for.",
          banner,
          heading: "Will this work for a one-chair business?",
          blocks: [
            { p: `The question I got most on the call: "Does this work if it's just me?"` },
            { p: "Yes. The Client Engine is built for owner-run businesses. One chair, one set of hands, no time to chase clients. That's exactly why the follow-up has to run without you." },
            ...(w.client_result ? [{ quote: w.client_result }] : []),
            { p: "The coaching calls are where we fit it to your business, week by week." },
            { p: `Workshop price (${coachingPrice}) closes ${dl}.` },
          ],
          cta: CTA_COACHING,
        },
      };
    case 10:
      return {
        subject: `Closes today at ${w.offer_deadline ? mtTime(w.offer_deadline) : ""}`,
        content: {
          preheader: `After that it's $${COACHING_REGULAR}.`,
          banner,
          heading: "The workshop price is about to close",
          blocks: [
            { p: `The ${coachingPrice} workshop price ends today at ${w.offer_deadline ? mtTime(w.offer_deadline) : ""}. After that it goes back to $${COACHING_REGULAR}.` },
            { p: "If empty chairs cost you even $1,000 a month, this pays for itself in the first few weeks." },
          ],
          cta: CTA_COACHING,
        },
      };
    case 11:
      return {
        subject: "You missed it. Here's the replay (72 hours)",
        content: {
          preheader: "Watch it before it comes down.",
          banner,
          heading: "You missed it. Here's the replay",
          blocks: [
            { p: "Life happens. Here's the replay:" },
            links(["Replay", w.replay_url]),
            { p: `It's up for 72 hours, until ${w.replay_ends_at ? mtWhen(w.replay_ends_at) : ""}. Watch the first 20 minutes at least. That's where we find your leak.` },
            { p: `At the end, I share how to install the Client Engine with me: Client Engine Coaching, ${coachingPrice} until ${dl}.` },
          ],
          cta: CTA_COACHING,
        },
      };
    case 12:
      return {
        subject: "Replay comes down tonight",
        content: {
          preheader: "Last chance to watch it.",
          banner,
          heading: "The replay comes down tonight",
          blocks: [
            { p: `The replay comes down tonight at ${w.replay_ends_at ? mtTime(w.replay_ends_at) : ""}.` },
            links(["Replay", w.replay_url]),
            { p: "If you already know you want help installing it, skip ahead." },
          ],
          cta: CTA_COACHING,
        },
      };
    case 13:
      return {
        subject: "Not a course person? Read this",
        content: {
          preheader: "Some owners want it done with them.",
          banner,
          heading: "Rather have it done with you?",
          blocks: [
            { p: "Some owners told me they don't want another course. They want someone to set it up with them." },
            { p: `That's the Client Engine Accelerator: 3 months, a done-with-you setup of your client system, and the guarantee: ${w.guarantee_count} new booked appointments in 30 days, or we keep working with you until you get them.` },
            { p: "If that's you, book a free 30-minute strategy call. You'll leave with a game plan either way." },
            { p: "Not ready? No stress. I'll keep sending you one useful idea a week for filling your book." },
          ],
          cta: w.strategy_call_url ? { label: "Book a strategy call", url: w.strategy_call_url } : undefined,
        },
      };
    default:
      return null;
  }
}
