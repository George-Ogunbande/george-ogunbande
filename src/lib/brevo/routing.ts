// Which Brevo list a contact joins or leaves for each event, and the checks repeated just before each action goes
// out. Pure rules with no imports, so tests/routing.test.mjs runs them offline.
// Source: Developer Handoff, 24 Dec 2026, page 2.

// List ids in George's Brevo account. #2 (general newsletter opt-ins) stays apart from the workflow lists, and #5
// (identified_contacts) belongs to Brevo, so nothing here uses it.
export const LIST = {
  newsletter: 2,
  tips: 3,
  started: 6,
  completed: 7,
  followup: 8,
  applied: 9,
  booked: 10,
  client: 11,
  prep24h: 12,
  remind1h: 13,
  attended: 14,
  noShow: 15,
  acceleratorFollowup: 16,
  acceleratorApplied: 17,
  chapter: 18,
  reader: 19,
  purchased: 20,
} as const;

export const LIST_NAME: Record<number, string> = {
  2: "Newsletter",
  3: "Client Engine tips",
  6: "Scorecard started",
  7: "Scorecard completed",
  8: "Scorecard follow-up",
  9: "Breakthrough applied",
  10: "Breakthrough booked",
  11: "Accelerator client",
  12: "Session in 24 hours",
  13: "Session in 1 hour",
  14: "Session attended",
  15: "Session missed",
  16: "Accelerator follow-up",
  17: "Accelerator applied",
  18: "Chapter notes",
  19: "Reader notes",
  20: "Book purchased",
};

export type Scope = "newsletter" | "tips" | "scorecard_reminders" | "scorecard_followup" | "breakthrough_followup" | "smbb_chapter" | "smbb_reader";

// The list each permission controls. Withdrawing the permission removes the contact from it.
export const SCOPE_LIST: Record<Scope, number> = {
  newsletter: LIST.newsletter,
  tips: LIST.tips,
  scorecard_reminders: LIST.started,
  scorecard_followup: LIST.followup,
  breakthrough_followup: LIST.acceleratorFollowup,
  smbb_chapter: LIST.chapter,
  smbb_reader: LIST.reader,
};

const HOUR = 3_600_000;
const MINUTE = 60_000;

// ---- Scoring. Same rounding and tie rule as the results screen (public/scorecard/app.js): the percentage is
// Math.round(total * 100 / 24), and a tie goes to the later area (Keep, then Follow Up, then Fill).
export const AREAS = ["Fill", "Follow Up", "Keep"] as const;
export type Score = { areas: [number, number, number]; total: number; score: number; priority: (typeof AREAS)[number] };

export const validAnswers = (a: unknown): a is number[] => Array.isArray(a) && a.length === 12 && a.every((n) => n === 0 || n === 1 || n === 2);

export function scoreOf(answers: number[]): Score {
  if (!validAnswers(answers)) throw new Error("12 answers of 0, 1 or 2 are required");
  const areas = [0, 4, 8].map((i) => answers.slice(i, i + 4).reduce((n, a) => n + a, 0)) as Score["areas"];
  const total = areas[0] + areas[1] + areas[2];
  return { areas, total, score: Math.round((total * 100) / 24), priority: AREAS[areas.lastIndexOf(Math.min(...areas))] };
}

// ---- Planning: the outbox rows an event creates. Every row has a stable key (event, event id, action, list), so a
// repeated event adds nothing. Removals come before adds when a contact must enter a workflow again.
export type Action = "sync" | "add" | "remove" | "alert" | "resume_link";
export type Row = {
  event: string;
  // null means "the id of the consent record saved in the same transaction".
  event_id: string | null;
  action: Action;
  list?: number;
  payload?: Record<string, unknown>;
  // UTC time this may go out. Missing means now.
  due_at?: string;
  // Key of a row that must have been delivered first.
  requires?: string;
};
export const keyOf = (r: Pick<Row, "event" | "event_id" | "action" | "list">) => [r.event, r.event_id, r.action, r.list].filter((x) => x !== undefined && x !== null).join(":");

const add = (event: string, event_id: string | null, list: number, extra: Partial<Row> = {}): Row => ({ event, event_id, action: "add", list, ...extra });
const drop = (event: string, event_id: string | null, lists: number[]): Row[] => lists.map((list) => ({ event, event_id, action: "remove", list }));

export const plan = {
  // Saved start. #6 and #7 are cleared first so a repeat attempt can enter the recovery workflow again.
  registered(attempt: string, o: { remind: boolean; tips: boolean }): Row[] {
    const e = "scorecard.registered";
    return [
      ...drop(e, attempt, [LIST.started, LIST.completed]),
      ...(o.remind ? [add(e, attempt, LIST.started, { payload: { attempt, resume: true } })] : []),
      ...(o.tips ? [add(e, attempt, LIST.tips)] : []),
    ];
  },
  // Results and #7 go first; #8 waits until they are delivered.
  completed(attempt: string, s: Score, o: { followup: boolean }): Row[] {
    const e = "scorecard.completed";
    const sync: Row = { event: e, event_id: attempt, action: "sync", list: LIST.completed, payload: { attempt, results: true, score: s.score, priority: s.priority } };
    return [sync, ...drop(e, attempt, [LIST.started]), ...(o.followup ? [add(e, attempt, LIST.followup, { payload: { attempt }, requires: keyOf(sync) }), ...drop(e, attempt, [LIST.tips])] : [])];
  },
  // Follow-up emails agreed to on the results screen. The results are sent again because the first sync may have been
  // held back while there was no permission.
  followupGranted(attempt: string, s: Score): Row[] {
    const e = "scorecard.followup_granted";
    const sync: Row = { event: e, event_id: attempt, action: "sync", list: LIST.completed, payload: { attempt, results: true, score: s.score, priority: s.priority } };
    return [sync, add(e, attempt, LIST.followup, { payload: { attempt }, requires: keyOf(sync) }), ...drop(e, attempt, [LIST.tips])];
  },
  granted(scope: Scope): Row[] {
    const e = `consent.${scope}`;
    return [add(e, null, SCOPE_LIST[scope]), ...(scope === "smbb_reader" ? drop(e, null, [LIST.chapter]) : [])];
  },
  withdrawn(id: string, scopes: Scope[]): Row[] {
    return drop("consent.withdrawn", id, scopes.map((s) => SCOPE_LIST[s]));
  },
  // A saved application: one private alert to George, plus the applicant's own list. An Accelerator application adds
  // #17 only; #11 needs a verified payment.
  applied(application: string, kind: "apply-free" | "apply"): Row[] {
    const e = kind === "apply-free" ? "breakthrough.applied" : "accelerator.applied";
    return [
      { event: e, event_id: application, action: "alert", payload: { application, kind } },
      ...(kind === "apply-free"
        ? [...drop(e, application, [LIST.applied]), add(e, application, LIST.applied, { payload: { application } }), ...drop(e, application, [LIST.tips, LIST.followup])]
        : [add(e, application, LIST.acceleratorApplied, { payload: { application } }), ...drop(e, application, [LIST.tips, LIST.followup, LIST.acceleratorFollowup])]),
    ];
  },
  bookingConfirmed(booking: string, revision: number, startsAt: number, now: number): Row[] {
    const e = "booking.confirmed";
    return [
      ...drop(e, booking, [LIST.booked, LIST.prep24h, LIST.remind1h, LIST.attended, LIST.noShow]),
      add(e, booking, LIST.booked, { payload: { booking, revision } }),
      ...drop(e, booking, [LIST.tips, LIST.followup]),
      ...sessionJobs(booking, revision, startsAt, now),
    ];
  },
  // A new time replaces the timed emails. The confirmation (#10) is not sent a second time.
  bookingRescheduled(booking: string, revision: number, startsAt: number, now: number): Row[] {
    return [...drop("booking.rescheduled", `${booking}.r${revision}`, [LIST.prep24h, LIST.remind1h]), ...sessionJobs(booking, revision, startsAt, now)];
  },
  bookingCancelled(booking: string, revision: number): Row[] {
    return drop("booking.cancelled", `${booking}.r${revision}`, [LIST.booked, LIST.prep24h, LIST.remind1h]);
  },
  attended(booking: string, o: { followup: boolean }): Row[] {
    const e = "booking.attended";
    return [...drop(e, booking, [LIST.prep24h, LIST.remind1h]), add(e, booking, LIST.attended, { payload: { booking } }), ...(o.followup ? [add(e, booking, LIST.acceleratorFollowup, { payload: { booking } })] : [])];
  },
  noShow(booking: string): Row[] {
    const e = "booking.no_show";
    return [...drop(e, booking, [LIST.prep24h, LIST.remind1h]), add(e, booking, LIST.noShow, { payload: { booking } })];
  },
  paid(payment: string): Row[] {
    const e = "client.paid";
    return [add(e, payment, LIST.client), ...drop(e, payment, [LIST.tips, LIST.followup, LIST.acceleratorFollowup])];
  },
  // A purchase grants no marketing permission; the guard only lets #20 through for someone who already opted in.
  bookPurchased(order: string): Row[] {
    const e = "book.purchased";
    return [add(e, order, LIST.purchased), ...drop(e, order, [LIST.chapter])];
  },
  resumeLink(request: string, attempt: string): Row[] {
    return [{ event: "scorecard.link_requested", event_id: request, action: "resume_link", payload: { attempt } }];
  },
};

// Timed session emails, keyed by booking and revision. A window that has already passed is skipped.
function sessionJobs(booking: string, revision: number, startsAt: number, now: number): Row[] {
  const jobs: Row[] = [];
  for (const [list, before] of [[LIST.prep24h, 24 * HOUR], [LIST.remind1h, HOUR]] as const) {
    const due = startsAt - before;
    if (due > now) jobs.push(add("booking.session", `${booking}.r${revision}`, list, { payload: { booking, revision }, due_at: new Date(due).toISOString() }));
  }
  return jobs;
}

// ---- The check just before an action goes out, against the contact's state at that moment.
export type State = {
  // Unsubscribed, bounced or blocked in Brevo.
  blocked: boolean;
  // Whether this contact has ever been shared with Brevo. If not, there is nothing to remove there.
  synced: boolean;
  consents: Scope[];
  // The contact's latest scorecard attempt.
  attempt: { id: string; created: number; finished: boolean; stopped: boolean } | null;
  applied: boolean;
  accelerator: boolean;
  paid: boolean;
  purchased: boolean;
  // Has a confirmed upcoming session.
  booked: boolean;
  // The booking this row is about, if any.
  booking: { id: string; revision: number; status: "confirmed" | "cancelled" | "attended" | "no_show"; startsAt: number } | null;
  // Lists the contact is on in Brevo now (staff may have added some by hand), and lists they unsubscribed from.
  lists: number[];
  unsubscribed: number[];
  // Whether the row this one requires has been delivered.
  requirementMet: boolean;
};
export type Verdict = { ok: true } | { ok: false; reason: string; wait?: boolean };
type Checked = { action: Action; list?: number | null; payload?: Record<string, unknown> | null; due_at: string; created_at: string };

const no = (reason: string): Verdict => ({ ok: false, reason });
const yes: Verdict = { ok: true };

export function guard(row: Checked, s: State, now: number): Verdict {
  const on = (list: number) => s.lists.includes(list);
  const can = (scope: Scope) => s.consents.includes(scope);
  const p = row.payload ?? {};
  const age = now - Date.parse(row.created_at);

  // George's own alerts are never held back, and neither are removals of anyone Brevo knows about.
  if (row.action === "alert") return yes;
  if (row.action === "remove") return s.synced ? yes : no("Never shared with Brevo");
  // They asked for this one themselves, so a marketing unsubscribe doesn't stop it.
  if (row.action === "resume_link") {
    if (!s.attempt || s.attempt.id !== p.attempt || s.attempt.finished) return no("No unfinished scorecard");
    return age > HOUR ? no("Request is over an hour old") : yes;
  }
  if (s.blocked) return no("Unsubscribed or blocked in Brevo");

  const list = row.list ?? 0;
  if (s.unsubscribed.includes(list)) return no("Unsubscribed from this list in Brevo");
  const applied = s.applied || on(LIST.applied);
  const accelerator = s.accelerator || on(LIST.acceleratorApplied);
  const paid = s.paid || on(LIST.client);
  const booked = s.booked || on(LIST.booked);
  const later = applied ? "Already applied" : booked ? "Already booked" : accelerator ? "Already applied for the Accelerator" : paid ? "Already a client" : null;
  const known = s.consents.length > 0 || s.applied || s.accelerator;
  // Emails tied to a moment are dropped rather than sent days late, for example after delivery was paused.
  const late = age > 72 * HOUR;

  if (row.action === "sync") {
    if (!known) return no("No permission to share with Brevo");
    if (!s.attempt || s.attempt.id !== p.attempt) return no("Replaced by a newer attempt");
    return s.attempt.finished ? yes : no("Scorecard isn't finished");
  }

  switch (list) {
    case LIST.newsletter:
      return can("newsletter") ? yes : no("No newsletter permission");
    case LIST.tips:
      if (!can("tips")) return no("No tips permission");
      if (later) return no(later);
      return on(LIST.followup) || (can("scorecard_followup") && s.attempt?.finished) ? no("Already on scorecard follow-up") : yes;
    case LIST.started:
      if (!can("scorecard_reminders")) return no("No reminder permission");
      if (!s.attempt || s.attempt.id !== p.attempt) return no("Replaced by a newer attempt");
      if (s.attempt.finished || on(LIST.completed)) return no("Scorecard is finished");
      if (s.attempt.stopped) return no("Reminders were turned off");
      return now - s.attempt.created > 48 * HOUR ? no("The 48-hour reminder window has passed") : yes;
    case LIST.followup:
      if (!can("scorecard_followup")) return no("No follow-up permission");
      if (!s.attempt || s.attempt.id !== p.attempt) return no("Replaced by a newer attempt");
      if (!s.attempt.finished) return no("Scorecard isn't finished");
      if (later) return no(later);
      if (!s.requirementMet) return { ok: false, reason: "Waiting for the results to sync", wait: true };
      return late ? no("Over 72 hours late") : yes;
    case LIST.applied:
      if (!s.applied) return no("No saved application");
      if (s.booked) return no("Already booked");
      return late ? no("Over 72 hours late") : yes;
    case LIST.booked:
      if (s.booking?.status !== "confirmed") return no("Booking isn't confirmed");
      return s.booking.startsAt <= now ? no("The session has started") : yes;
    case LIST.prep24h:
    case LIST.remind1h: {
      const b = s.booking;
      if (!b || b.status !== "confirmed") return no("Booking isn't confirmed");
      if (b.revision !== p.revision) return no("The session was moved");
      const until = b.startsAt - now;
      if (list === LIST.prep24h) return until > 20 * HOUR && until <= 24 * HOUR ? yes : no("Outside the 24-hour window");
      return until > 30 * MINUTE && until <= HOUR ? yes : no("Outside the one-hour window");
    }
    case LIST.attended:
      if (s.booking?.status !== "attended") return no("Attendance isn't confirmed");
      return late ? no("Over 72 hours late") : yes;
    case LIST.noShow:
      if (s.booking?.status !== "no_show") return no("The no-show isn't confirmed");
      if (s.booked) return no("Already booked again");
      return late ? no("Over 72 hours late") : yes;
    case LIST.acceleratorFollowup:
      if (!can("breakthrough_followup")) return no("No follow-up permission");
      if (s.booking?.status !== "attended") return no("Attendance isn't confirmed");
      if (accelerator) return no("Already applied for the Accelerator");
      if (paid) return no("Already a client");
      return late ? no("Over 72 hours late") : yes;
    case LIST.acceleratorApplied:
      return s.accelerator ? yes : no("No saved application");
    case LIST.client:
      return s.paid ? yes : no("No verified payment");
    case LIST.chapter:
      if (!can("smbb_chapter")) return no("No chapter notes permission");
      if (can("smbb_reader") || on(LIST.reader)) return no("Already gets reader notes");
      return s.purchased || on(LIST.purchased) ? no("Already bought the book") : yes;
    case LIST.reader:
      return can("smbb_reader") ? yes : no("No reader notes permission");
    case LIST.purchased:
      if (!s.purchased) return no("No verified purchase");
      return s.consents.length ? yes : no("A purchase alone gives no marketing permission");
    default:
      return no("Unknown list");
  }
}

// ---- Retries. Temporary failures wait 1, 2, 4... minutes (6 hours at most), then stop for a person to review.
export const MAX_TRIES = 8;
export const backoffMs = (tries: number) => Math.min(2 ** Math.max(0, tries - 1) * MINUTE, 6 * HOUR);

// ---- The two private alerts, worded as in the handoff. Returns null (nothing is sent) if either field is missing.
export function alertEmail(kind: string, id: unknown, receivedAt: unknown): { subject: string; text: string } | null {
  const when = typeof receivedAt === "string" ? Date.parse(receivedAt) : NaN;
  if (typeof id !== "string" || !/^[0-9a-f-]{36}$/i.test(id) || !Number.isFinite(when)) return null;
  const received = `${new Date(when).toISOString().slice(0, 16).replace("T", " ")} UTC`;
  const fields = `Application ID   ${id}\nReceived   ${received}`;
  if (kind === "apply-free")
    return {
      subject: "New Breakthrough Session application",
      text: `Hi George,\n\nA new application for a complimentary session is ready for review.\n\n${fields}\n\nReview the application and decide whether to invite the applicant to book.`,
    };
  if (kind === "apply")
    return {
      subject: "New Accelerator application",
      text: `Hi George,\n\nA new Accelerator application is ready for review.\n\n${fields}\n\nReview the application and record your next step in the admin dashboard.`,
    };
  return null;
}
