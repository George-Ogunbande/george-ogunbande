// Offline checks of the routing rules. No network, no database:  node --test tests/routing.test.mjs  (Node 24)
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { fixTemplate } from "../scripts/brevo-setup.mjs";
import { RANK, parseEvent } from "../src/lib/brevo/events.ts";
import { LIST, MAX_TRIES, SCOPE_LIST, alertEmail, backoffMs, guard, keyOf, plan, scoreOf, validAnswers } from "../src/lib/brevo/routing.ts";

const HOUR = 3_600_000;
const NOW = Date.parse("2027-01-15T18:00:00Z");
const lists = (rows, action) => rows.filter((r) => r.action === action).map((r) => r.list);
const state = (over = {}) => ({
  blocked: false, synced: true, consents: [], attempt: null, applied: false, accelerator: false, paid: false, purchased: false, booked: false, booking: null, lists: [], unsubscribed: [], requirementMet: true, ...over,
});
const row = (list, payload = {}, age = 0) => ({ action: "add", list, payload, due_at: new Date(NOW - age).toISOString(), created_at: new Date(NOW - age).toISOString() });
const allowed = (r, s) => guard(r, state(s), NOW).ok;
const attempt = (over = {}) => ({ id: "a1", created: NOW - HOUR, finished: false, stopped: false, ...over });
const booking = (over = {}) => ({ id: "b1", revision: 1, status: "confirmed", startsAt: NOW + 23 * HOUR, ...over });

test("score: zero, full marks, rounding and refusal of bad answers", () => {
  assert.deepEqual(scoreOf(Array(12).fill(0)), { areas: [0, 0, 0], total: 0, score: 0, priority: "Keep" });
  assert.equal(scoreOf(Array(12).fill(2)).score, 100);
  assert.equal(scoreOf([1, ...Array(11).fill(0)]).score, 4);
  for (const bad of [Array(11).fill(1), Array(13).fill(1), [...Array(11).fill(1), 3], [...Array(11).fill(1), "1"], [...Array(11).fill(1), 0.5], null]) assert.equal(validAnswers(bad), false);
  assert.throws(() => scoreOf([1, 2]));
});

test("ties go to the later area", () => {
  const areas = (f, u, k) => [f, u, k].flatMap((n) => [0, 1, 2, 3].map((i) => Math.max(0, Math.min(2, n - i * 2))));
  assert.equal(scoreOf(areas(2, 2, 5)).priority, "Follow Up");
  assert.equal(scoreOf(areas(2, 5, 2)).priority, "Keep");
  assert.equal(scoreOf(areas(5, 3, 3)).priority, "Keep");
  assert.equal(scoreOf(areas(1, 5, 6)).priority, "Fill");
});

test("the server scores every possible total exactly like the results screen", () => {
  const app = readFileSync(new URL("../public/scorecard/app.js", import.meta.url), "utf8");
  assert.ok(app.includes("total=v.reduce((a,b)=>a+b,0),pct=Math.round(total*100/24)"), "the screen's rounding changed");
  assert.ok(app.includes("mode=v.lastIndexOf(low)"), "the screen's tie rule changed");
  for (let f = 0; f <= 8; f++)
    for (let u = 0; u <= 8; u++)
      for (let k = 0; k <= 8; k++) {
        const answers = [f, u, k].flatMap((n) => [0, 1, 2, 3].map((i) => Math.max(0, Math.min(2, n - i * 2))));
        const v = [f, u, k], s = scoreOf(answers);
        assert.equal(s.score, Math.round(((f + u + k) * 100) / 24));
        assert.equal(s.priority, ["Fill", "Follow Up", "Keep"][v.lastIndexOf(Math.min(...v))]);
      }
});

test("registration: reminders and tips only when ticked", () => {
  assert.deepEqual(lists(plan.registered("a1", { remind: false, tips: false }), "add"), []);
  assert.deepEqual(lists(plan.registered("a1", { remind: true, tips: true }), "add"), [LIST.started, LIST.tips]);
});

test("#6 recovery: exits on completion, withdrawal, a newer attempt or after 48 hours", () => {
  const r = row(LIST.started, { attempt: "a1" });
  const ok = { consents: ["scorecard_reminders"], attempt: attempt() };
  assert.ok(allowed(r, ok));
  assert.ok(!allowed(r, { ...ok, consents: [] }));
  assert.ok(!allowed(r, { ...ok, attempt: attempt({ finished: true }) }));
  assert.ok(!allowed(r, { ...ok, attempt: attempt({ stopped: true }) }));
  assert.ok(!allowed(r, { ...ok, attempt: attempt({ id: "a2" }) }));
  assert.ok(!allowed(r, { ...ok, attempt: attempt({ created: NOW - 49 * HOUR }) }));
  assert.ok(!allowed(r, { ...ok, lists: [LIST.completed] }));
});

test("#8 follow-up: after the results, with permission, and never for someone further along", () => {
  const rows = plan.completed("a1", scoreOf(Array(12).fill(0)), { followup: true });
  assert.equal(rows[0].action, "sync");
  assert.deepEqual([rows[0].payload.score, rows[0].payload.priority], [0, "Keep"]);
  const add = rows.find((r) => r.list === LIST.followup);
  assert.equal(add.requires, keyOf(rows[0]));
  assert.ok(!lists(plan.completed("a1", scoreOf(Array(12).fill(0)), { followup: false }), "add").includes(LIST.followup));

  const r = row(LIST.followup, { attempt: "a1" });
  const ok = { consents: ["scorecard_followup"], attempt: attempt({ finished: true }) };
  assert.ok(allowed(r, ok));
  assert.ok(!allowed(r, { ...ok, consents: [] }));
  assert.equal(guard(r, state({ ...ok, requirementMet: false }), NOW).wait, true);
  for (const stop of [{ applied: true }, { booked: true }, { accelerator: true }, { paid: true }, { lists: [LIST.applied] }, { lists: [LIST.booked] }, { lists: [LIST.client] }, { lists: [LIST.acceleratorApplied] }, { unsubscribed: [LIST.followup] }, { blocked: true }])
    assert.ok(!allowed(r, { ...ok, ...stop }), JSON.stringify(stop));
});

test("#3 tips: explicit opt-in only, stops when the person moves on", () => {
  const r = row(LIST.tips);
  assert.ok(allowed(r, { consents: ["tips"] }));
  for (const stop of [{ consents: [] }, { applied: true }, { booked: true }, { accelerator: true }, { paid: true }, { lists: [LIST.followup] }]) assert.ok(!allowed(r, { consents: ["tips"], ...stop }), JSON.stringify(stop));
});

test("applications: one alert each; the Accelerator adds #17 and never #11", () => {
  const free = plan.applied("x", "apply-free"), paid = plan.applied("x", "apply");
  assert.equal(free.filter((r) => r.action === "alert").length, 1);
  assert.equal(paid.filter((r) => r.action === "alert").length, 1);
  assert.deepEqual(lists(free, "add"), [LIST.applied]);
  assert.deepEqual(lists(paid, "add"), [LIST.acceleratorApplied]);
  assert.ok(!allowed(row(LIST.client), { accelerator: true }));
  assert.ok(allowed(row(LIST.client), { paid: true }));
});

test("alerts: exact wording, only the two fields, blocked when either is missing", () => {
  const id = "11111111-2222-4333-8444-555555555555";
  const m = alertEmail("apply-free", id, "2026-12-24T09:05:00-07:00");
  assert.equal(m.subject, "New Breakthrough Session application");
  assert.match(m.text, /Received {3}2026-12-24 16:05 UTC/);
  assert.equal(alertEmail("apply", id, "2026-12-24T16:05:00Z").subject, "New Accelerator application");
  for (const [i, at] of [[undefined, "2026-12-24T16:05:00Z"], [id, undefined], ["", "x"], [id, ""]]) assert.equal(alertEmail("apply", i, at), null);
  assert.equal(alertEmail("waitlist", id, "2026-12-24T16:05:00Z"), null);
  assert.doesNotMatch(m.text, /https?:|@/);
});

test("session emails: windows, moved and cancelled sessions, late bookings", () => {
  const jobs = (hours) => plan.bookingConfirmed("b1", 1, NOW + hours * HOUR, NOW).filter((r) => r.event === "booking.session").map((r) => [r.list, Date.parse(r.due_at) - NOW]);
  assert.deepEqual(jobs(48), [[LIST.prep24h, 24 * HOUR], [LIST.remind1h, 47 * HOUR]]);
  assert.deepEqual(jobs(10), [[LIST.remind1h, 9 * HOUR]]);
  assert.deepEqual(jobs(0.5), []);
  const prep = row(LIST.prep24h, { booking: "b1", revision: 1 }), hour = row(LIST.remind1h, { booking: "b1", revision: 1 });
  assert.ok(allowed(prep, { booking: booking() }));
  assert.ok(!allowed(prep, { booking: booking({ startsAt: NOW + 19 * HOUR }) }));
  assert.ok(!allowed(prep, { booking: booking({ startsAt: NOW + 25 * HOUR }) }));
  assert.ok(!allowed(prep, { booking: booking({ revision: 2 }) }));
  assert.ok(!allowed(prep, { booking: booking({ status: "cancelled" }) }));
  assert.ok(allowed(hour, { booking: booking({ startsAt: NOW + 0.9 * HOUR }) }));
  assert.ok(!allowed(hour, { booking: booking({ startsAt: NOW + 0.4 * HOUR }) }));
  // Across the clock change the job is still exactly 24 hours before, because every time is UTC.
  const spring = Date.parse("2027-03-14T18:00:00Z");
  assert.equal(plan.bookingConfirmed("b1", 1, spring, NOW).find((r) => r.action === "add" && r.list === LIST.prep24h).due_at, "2027-03-13T18:00:00.000Z");
});

test("a moved session gets new timed emails but no second confirmation", () => {
  const rows = plan.bookingRescheduled("b1", 2, NOW + 72 * HOUR, NOW);
  assert.deepEqual(lists(rows, "add"), [LIST.prep24h, LIST.remind1h]);
  assert.ok(rows.every((r) => r.event_id === "b1.r2"));
});

test("#14, #15 and #16 need the confirmed outcome", () => {
  assert.ok(allowed(row(LIST.attended), { booking: booking({ status: "attended" }) }));
  assert.ok(!allowed(row(LIST.attended), { booking: booking() }));
  assert.ok(allowed(row(LIST.noShow), { booking: booking({ status: "no_show" }) }));
  for (const status of ["confirmed", "cancelled", "attended"]) assert.ok(!allowed(row(LIST.noShow), { booking: booking({ status }) }));
  const ok = { consents: ["breakthrough_followup"], booking: booking({ status: "attended" }) };
  assert.ok(allowed(row(LIST.acceleratorFollowup), ok));
  for (const stop of [{ consents: [] }, { accelerator: true }, { paid: true }, { booking: booking({ status: "no_show" }) }, { lists: [LIST.acceleratorApplied] }]) assert.ok(!allowed(row(LIST.acceleratorFollowup), { ...ok, ...stop }));
  assert.deepEqual(lists(plan.attended("b1", { followup: false }), "add"), [LIST.attended]);
});

test("book lists: a purchase alone gives no marketing permission", () => {
  assert.ok(!allowed(row(LIST.purchased), { purchased: true }));
  assert.ok(allowed(row(LIST.purchased), { purchased: true, consents: ["smbb_chapter"] }));
  assert.ok(allowed(row(LIST.chapter), { consents: ["smbb_chapter"] }));
  for (const stop of [{ purchased: true }, { consents: ["smbb_chapter", "smbb_reader"] }, { lists: [LIST.reader] }, { lists: [LIST.purchased] }]) assert.ok(!allowed(row(LIST.chapter), { consents: ["smbb_chapter"], ...stop }));
  assert.ok(!allowed(row(LIST.reader), { purchased: true }));
  assert.ok(allowed(row(LIST.reader), { consents: ["smbb_reader"] }));
});

test("paused delivery: welcome emails are dropped after 72 hours, alerts are not", () => {
  assert.ok(!allowed(row(LIST.applied, {}, 73 * HOUR), { applied: true }));
  assert.ok(guard({ ...row(null, {}, 500 * HOUR), action: "alert" }, state({ blocked: true, synced: false }), NOW).ok);
});

test("#2 stays apart from the workflow lists and #5 is never used", () => {
  assert.equal(SCOPE_LIST.newsletter, 2);
  assert.ok(!Object.values(LIST).includes(5));
  assert.equal(new Set(Object.values(LIST)).size, Object.values(LIST).length);
});

test("retries back off and stop", () => {
  assert.deepEqual([1, 2, 3, 4].map(backoffMs).map((ms) => ms / 60_000), [1, 2, 4, 8]);
  assert.ok(backoffMs(50) <= 6 * HOUR && MAX_TRIES < 20);
});

test("Brevo events: names, times and out-of-order arrival", () => {
  const e = parseEvent({ event: "hard_bounce", email: "A@Example.test", "message-id": "<1>", ts_event: 1_798_000_000 });
  assert.deepEqual([e.email, e.delivery, e.stop, e.at], ["a@example.test", "bounced", "Address bounced", new Date(1_798_000_000_000).toISOString()]);
  assert.equal(parseEvent({ event: "unsubscribed", email: "a@example.test" }).stop, "Unsubscribed in Brevo");
  assert.equal(parseEvent({ event: "unique_opened" }).opened, true);
  assert.equal(parseEvent({ event: "delivered", ts_epoch: 1_798_000_000_123 }).at, new Date(1_798_000_000_123).toISOString());
  assert.equal(parseEvent({}), null);
  assert.ok(RANK.delivered > RANK.deferred && RANK.spam > RANK.delivered);
});

test("template fixes: footer, saved-scorecard button and reply address", () => {
  const t = { htmlContent: '<a href="https://georgeogunbande.com/scorecard#quiz">Go</a> [Business mailing address required]', replyTo: "" };
  const { patch, left } = fixTemplate(t, { address: "1 Test St", reply: "r@example.test" });
  assert.equal(patch.htmlContent, `<a href="{{ contact.SCORECARD_RESUME_URL|default:'https://georgeogunbande.com/scorecard' }}">Go</a> 1 Test St`);
  assert.deepEqual([patch.replyTo, left], ["r@example.test", 0]);
  assert.equal(fixTemplate(t, {}).left, 1);
  assert.deepEqual(fixTemplate({ htmlContent: "fine", replyTo: "r@example.test" }, { address: "x", reply: "r@example.test" }).patch, {});
});
