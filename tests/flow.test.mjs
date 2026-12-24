// End-to-end run of the handoff's staging checks against tests/stack.mjs: the real site, a throwaway database and a
// stand-in for Brevo. Start the stack first, then:  node --test tests/flow.test.mjs
// Writes tests/results.json (fixture, UTC time, expected and actual lists, message ids, pass or fail) for the record.
import assert from "node:assert/strict";
import { createHash, createHmac, randomUUID } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test, { after } from "node:test";
import { LIST, plan, scoreOf } from "../src/lib/brevo/routing.ts";

const file = process.env.TEST_STACK_FILE ?? join(tmpdir(), "george-stack.json");
if (!existsSync(file)) throw new Error("Start tests/stack.mjs first.");
const S = JSON.parse(readFileSync(file, "utf8"));
const HOUR = 3_600_000;
const run = Date.now().toString(36);
const person = (name) => `${name}-${run}@example.test`;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const sha = (s) => createHash("sha256").update(s).digest("hex");
const record = [];
after(() => writeFileSync(new URL("./results.json", import.meta.url), JSON.stringify(record, null, 2)));

// ---- The database, as the server sees it.
async function db(method, path, body, prefer = "return=representation") {
  const r = await fetch(`${S.rest}/${path}`, { method, headers: { Authorization: `Bearer ${S.service}`, "Content-Type": "application/json", Prefer: prefer }, body: body && JSON.stringify(body) });
  const t = await r.text();
  assert.ok(r.ok, `${method} ${path}: ${t}`);
  return t ? JSON.parse(t) : null;
}
const rows = (table, q) => db("GET", `${table}?${q}`);
const commit = (p) => db("POST", "rpc/ce_commit", { p });
const consent = (email, scope, version, extra = {}) => commit({ email, consents: [{ scope, source: "test", version, outbox: plan.granted(scope) }], ...extra });
const queue = (email) => rows("brevo_outbox", `contact=eq.${encodeURIComponent(email)}&order=seq`);

// ---- The site.
async function call(path, body, { site = S.live, headers = {} } = {}) {
  const r = await fetch(site + path, { method: "POST", headers: { "Content-Type": "application/json", Origin: site, ...headers }, body: typeof body === "string" ? body : JSON.stringify(body) });
  return { status: r.status, ...(await r.json().catch(() => ({}))) };
}
const card = (body, o) => call("/scorecard/assessment", body, o);
const start = (email, over = {}, o) => card({ action: "register", request: randomUUID(), name: "Ada", email, ...over }, o);
async function answers(token, values, from = 0) {
  let last;
  for (let i = 0; i < values.length; i++) last = await card({ action: "answer", token, index: from + i, value: values[i] });
  return last;
}
const intake = await import("../src/lib/client-engine/intake.ts").then((m) => m.intake);
const apply = (email, kind, over = {}) => call("/scorecard/submit", { kind, request: randomUUID(), name: "Ada Obi", email, type: "Coach", goal: "SECRET-GOAL", ...Object.fromEntries(intake.map(([k, , o]) => [k, o[0]])), ...over });

// ---- The Brevo stand-in.
const sink = () => fetch(`${S.sink}/__state`).then((r) => r.json());
const contact = async (email) => (await sink()).contacts[email];
const on = async (email) => ((await contact(email))?.listIds ?? []).toSorted((a, b) => a - b);
const fail = (list) => fetch(`${S.sink}/__fail`, { method: "POST", body: JSON.stringify(list) });
const cron = () => fetch(`${S.live}/api/cron/brevo-outbox`, { headers: { Authorization: "Bearer test-cron" } }).then((r) => r.json());
// Runs the scheduled job until nothing that is due for these contacts is left waiting.
async function settle(...emails) {
  for (let i = 0; i < 40; i++) {
    await cron();
    const open = (await Promise.all(emails.map(queue))).flat().filter((r) => r.status === "sending" || (r.status === "pending" && Date.parse(r.due_at) <= Date.now() && !(r.retry_at && Date.parse(r.retry_at) > Date.now())));
    if (!open.length) return;
    await sleep(150);
  }
  assert.fail(`queue never emptied for ${emails}`);
}
const alertsFor = async (id) => (await sink()).mails.filter((m) => m.textContent?.includes(id));

async function expectLists(fixture, email, expected) {
  const actual = await on(email);
  const [state, q] = [await contact(email), await queue(email)];
  record.push({ fixture, contact: email, at: new Date().toISOString(), expected, actual, history: state?.history ?? [], excluded: q.filter((r) => r.status === "suppressed").map((r) => `#${r.list}: ${r.note}`), pass: JSON.stringify(actual) === JSON.stringify(expected.toSorted((a, b) => a - b)) });
  assert.deepEqual(actual, expected.toSorted((a, b) => a - b), `${fixture}: ${JSON.stringify(q.map((r) => [r.event, r.action, r.list, r.status, r.note]))}`);
}

// ---- Bookings, through the signed callback.
function booking(event, over = {}) {
  const raw = JSON.stringify(event);
  const ts = String(over.ts ?? Math.floor(Date.now() / 1000));
  const sig = over.sig ?? createHmac("sha256", "test-booking").update(`${ts}.${raw}`).digest("hex");
  return call("/api/booking/callback", raw, { headers: { "X-Booking-Timestamp": ts, "X-Booking-Signature": sig } });
}
const event = (type, id, revision, at, email, eventId = randomUUID()) => ({ id: eventId, type: `booking.${type}`, booking: { id, revision, starts_at: new Date(at).toISOString(), email } });
async function booked(name, startsAt, over = {}) {
  const email = person(name), id = `bk-${name}-${run}`;
  const app = await apply(email, "apply-free", over);
  assert.equal(app.ok, true);
  const r = await booking(event("confirmed", id, 1, startsAt, email));
  assert.equal(r.outcome, "applied");
  await settle(email);
  return { email, id };
}
// Sessions can't be marked attended before they start, so the clock is moved by changing the saved start time.
const startNow = (id) => db("PATCH", `ce_bookings?id=eq.${id}`, { starts_at: new Date(Date.now() - 60_000).toISOString() });

const twelve = (n) => Array(12).fill(n);
const opts = { concurrency: 4 };

test("delivery off: everything is saved, nothing leaves, and the queue goes out later", async () => {
  const email = person("held");
  const before = (await sink()).calls.length;
  const r = await start(email, { remind: true }, { site: S.held });
  assert.equal(r.ok, true);
  assert.equal(r.enabled, false);
  const cronHeld = await fetch(`${S.held}/api/cron/brevo-outbox`, { headers: { Authorization: "Bearer test-cron" } }).then((x) => x.json());
  assert.match(cronHeld.held, /switched off/);
  await sleep(400);
  assert.equal((await sink()).calls.length, before);
  assert.deepEqual((await queue(email)).map((x) => [x.action, x.list, x.status]), [["add", LIST.started, "pending"]]);
  await settle(email);
  await expectLists("delivery resumed", email, [LIST.started]);
});

test("journeys", opts, async (t) => {
  const check = (name, fn) => t.test(name, fn);
  await Promise.all([
    check("0/12 is kept without email permission, and Brevo is never told", async () => {
      const email = person("zero");
      const r = await start(email);
      assert.deepEqual([r.ok, r.answers.length], [true, 0]);
      const [a] = await rows("ce_attempts", `email=eq.${email}`);
      assert.deepEqual([a.answers, a.finished, a.first_name], ["[]", null, "Ada"]);
      assert.equal((await rows("ce_consents", `email=eq.${email}`)).length, 0);
      await settle(email);
      assert.equal(await contact(email), undefined);
    }),
    check("bad names and emails are refused by the server", async () => {
      for (const [name, email] of [["", person("bad")], ["Ada", "nope"], ["<b>", person("bad")], ["x".repeat(81), person("bad")]]) assert.equal((await start(email, { name })).status, 400);
      assert.equal((await rows("ce_contacts", `email=eq.${person("bad")}`)).length, 0);
    }),
    check("sending the same form twice saves one attempt, and both links work", async () => {
      const email = person("retry"), request = randomUUID();
      const [a, b] = await Promise.all([start(email, { request, remind: true }), start(email, { request, remind: true })]);
      assert.equal(a.eventID, b.eventID);
      assert.equal((await rows("ce_attempts", `email=eq.${email}`)).length, 1);
      for (const x of [a, b]) assert.equal((await card({ action: "resume", token: x.token })).ok, true);
      await settle(email);
      assert.equal((await queue(email)).filter((r) => r.action === "add").length, 1);
    }),
    check("#6: private link in Brevo, only its hash is stored, second browser opens at question seven", async () => {
      const email = person("resume");
      const r = await start(email, { remind: true });
      await answers(r.token, [0, 1, 2, 0, 1, 2]);
      await settle(email);
      await expectLists("6/12 with reminders", email, [LIST.started]);
      const c = await contact(email);
      assert.equal(c.attributes.FIRSTNAME, "Ada");
      const token = c.attributes.SCORECARD_RESUME_URL.match(/\/scorecard#resume-([\w-]+)$/)[1];
      const links = await rows("ce_links", `select=hash,ce_attempts!inner(email)&ce_attempts.email=eq.${email}`);
      assert.ok(links.some((l) => l.hash === sha(token)) && links.every((l) => l.hash !== token));
      const other = await card({ action: "resume", token });
      assert.deepEqual(other.answers, [0, 1, 2, 0, 1, 2]);
      const seven = await card({ action: "answer", token, index: 6, value: 1 });
      assert.equal(seven.answers.length, 7);
      const saved = await rows("ce_answers", `attempt=eq.${(await rows("ce_attempts", `email=eq.${email}`))[0].id}&order=question`);
      assert.deepEqual(saved.map((x) => x.value), [0, 1, 2, 0, 1, 2, 1]);
    }),
    check("expired and made-up links are refused", async () => {
      const email = person("expired");
      const r = await start(email);
      await db("PATCH", `ce_links?hash=eq.${sha(r.token)}`, { expires_at: new Date(Date.now() - 1000).toISOString() });
      assert.equal((await card({ action: "resume", token: r.token })).status, 404);
      assert.equal((await card({ action: "resume", token: "x".repeat(43) })).status, 404);
    }),
    check("fresh link: one email to the address on file, the same answer for a stranger", async () => {
      const email = person("relink");
      await start(email);
      const known = await card({ action: "relink", email }), stranger = await card({ action: "relink", email: person("stranger") });
      assert.deepEqual(known, stranger);
      await settle(email);
      const mails = (await sink()).mails.filter((m) => m.to?.[0].email === email);
      assert.equal(mails.length, 1);
      const token = mails[0].textContent.match(/#resume-([\w-]+)/)[1];
      assert.equal((await card({ action: "resume", token })).ok, true);
      assert.equal((await sink()).mails.filter((m) => m.to?.[0].email === person("stranger")).length, 0);
    }),
    check("12/12 with no consent: results are shown, Brevo gets nothing", async () => {
      const email = person("quiet");
      const r = await start(email);
      assert.equal((await answers(r.token, twelve(1))).answers.length, 12);
      const [a] = await rows("ce_attempts", `email=eq.${email}`);
      assert.deepEqual([a.score, a.priority], [50, "Keep"]);
      await settle(email);
      assert.equal(await contact(email), undefined);
    }),
    check("#7 then #8: zero score, results first, #6 and #3 stop", async () => {
      const email = person("followup");
      const r = await start(email, { remind: true, tips: true });
      await settle(email);
      await expectLists("registered with both boxes", email, [LIST.tips, LIST.started]);
      await answers(r.token, twelve(0));
      await settle(email);
      await expectLists("12/12, reminders only", email, [LIST.tips, LIST.completed]);
      assert.equal((await card({ action: "followup", token: r.token })).ok, true);
      await settle(email);
      await expectLists("12/12 with follow-up", email, [LIST.completed, LIST.followup]);
      const c = await contact(email);
      assert.strictEqual(c.attributes.SCORECARD_SCORE, 0);
      assert.equal(c.attributes.SCORECARD_PRIORITY, "Keep");
      assert.ok(c.history.indexOf("+7") < c.history.indexOf("+8"));
      // Asking again changes nothing.
      await card({ action: "followup", token: r.token });
      await settle(email);
      assert.equal((await contact(email)).history.filter((h) => h === "+8").length, 1);
    }),
    check("two tabs finishing at once give one result", async () => {
      const email = person("tabs");
      const r = await start(email, { remind: true });
      await answers(r.token, twelve(2).slice(1));
      const both = await Promise.all([0, 2].map((value) => card({ action: "answer", token: r.token, index: 11, value })));
      assert.ok(both.every((x) => x.ok));
      const [a] = await rows("ce_attempts", `email=eq.${email}`);
      assert.equal(a.score, scoreOf(JSON.parse(a.answers)).score);
      assert.equal((await queue(email)).filter((x) => x.action === "sync").length, 1);
    }),
    check("opting out during the wait removes #6 and closes the attempt to reminders", async () => {
      const email = person("optout");
      const r = await start(email, { remind: true });
      await settle(email);
      assert.equal((await card({ action: "optout", token: r.token })).cancelled, true);
      await settle(email);
      await expectLists("opted out while waiting", email, []);
      const [c] = await rows("ce_consents", `email=eq.${email}`);
      assert.ok(c.revoked_at && c.granted_at && c.source === "scorecard_registration" && c.wording_version === "reminders-2026-12");
    }),
    check("a repeat attempt leaves #6 and joins it again", async () => {
      const email = person("repeat");
      const one = await start(email, { remind: true });
      await settle(email);
      await start(email, { remind: true });
      await settle(email);
      // The permission was already active, so only the new attempt's rows are added.
      assert.deepEqual((await contact(email)).history, ["+6", "-6", "+6"]);
      const list = await rows("ce_attempts", `email=eq.${email}&order=created`);
      assert.ok(list[0].stopped && !list[1].stopped);
      await answers(one.token, twelve(1));
      await settle(email);
      assert.ok(!(await on(email)).includes(LIST.completed), "an old attempt must not count as the current one");
    }),
    check("missing name: the contact is saved without one, so the drafts say \"there\"", async () => {
      const email = person("noname");
      await consent(email, "newsletter", "footer-2026-12");
      await settle(email);
      await expectLists("newsletter", email, [LIST.newsletter]);
      assert.equal("FIRSTNAME" in (await contact(email)).attributes, false);
    }),
    check("unsubscribing in Brevo is respected, and ends the permissions here", async () => {
      const email = person("unsub");
      await consent(email, "tips", "tips-2026-12");
      await settle(email);
      const hook = (token) => call("/api/brevo/webhook", { event: "unsubscribed", email }, { headers: { Authorization: `Bearer ${token}` } });
      assert.equal((await hook("wrong")).status, 401);
      assert.equal((await hook("test-webhook")).status, 200);
      assert.equal((await hook("test-webhook")).status, 200);
      await settle(email);
      await expectLists("unsubscribed", email, []);
      assert.equal((await rows("ce_consents", `email=eq.${email}&revoked_at=is.null`)).length, 0);
      const r = await apply(email, "apply-free");
      await settle(email, `alert:${r.eventID.replace("-SubmitApplication", "")}`);
      await expectLists("unsubscribed, then applied", email, []);
    }),
    check("someone blocked by hand in Brevo is not added to anything", async () => {
      const email = person("blocked");
      await fetch(`${S.sink}/__contact`, { method: "POST", body: JSON.stringify({ email, emailBlacklisted: true }) });
      await start(email, { remind: true });
      await settle(email);
      await expectLists("blocked in Brevo", email, []);
    }),
  ]);
});

test("applications and sessions", opts, async (t) => {
  const check = (name, fn) => t.test(name, fn);
  await Promise.all([
    check("#9: one private alert with only two fields; tips and follow-up stop; a repeat adds nothing", async () => {
      const email = person("free");
      const r0 = await start(email, { tips: true });
      await answers(r0.token, twelve(1));
      await card({ action: "followup", token: r0.token });
      await settle(email);
      const body = { request: randomUUID() };
      const r = await apply(email, "apply-free", body), again = await apply(email, "apply-free", body), third = await apply(email, "apply-free");
      const id = r.eventID.replace("-SubmitApplication", "");
      assert.ok(again.eventID === r.eventID && third.eventID === r.eventID);
      await settle(email, `alert:${id}`);
      await expectLists("free application", email, [LIST.completed, LIST.applied]);
      const mails = await alertsFor(id);
      assert.equal(mails.length, 1);
      const [m] = mails;
      assert.deepEqual([m.to, m.subject, m.replyTo], [[{ email: "alerts@example.test" }], "New Breakthrough Session application", undefined]);
      for (const secret of [email, "Ada", "SECRET-GOAL", "Coach", "http", "resume"]) assert.ok(!(m.textContent + m.htmlContent + m.subject).includes(secret), secret);
      assert.ok(!(await sink()).mails.some((x) => x.to?.[0].email === email && x.subject.startsWith("New ")));
      record.push({ fixture: "free application alert", at: new Date().toISOString(), application: id, messageIds: mails.map((x) => x.id), pass: true });
    }),
    check("#17: the Accelerator application alone never adds #11", async () => {
      const email = person("accel");
      const r = await apply(email, "apply");
      const id = r.eventID.replace("-SubmitApplication", "");
      await settle(email, `alert:${id}`);
      await expectLists("Accelerator application", email, [LIST.acceleratorApplied]);
      const mails = await alertsFor(id);
      assert.deepEqual(mails.map((m) => m.subject), ["New Accelerator application"]);
      assert.match(mails[0].textContent, /record your next step in the admin dashboard/);
      record.push({ fixture: "Accelerator application alert", at: new Date().toISOString(), application: id, messageIds: mails.map((x) => x.id), pass: true });
      // #11 only after a verified payment.
      const pay = `pi_test_${run}`;
      await db("POST", "ce_payments", { id: pay, application: id, email, amount_minor: 199700, currency: "CAD" });
      await commit({ email, outbox: plan.paid(pay) });
      await commit({ email, outbox: plan.paid(pay) });
      await settle(email);
      await expectLists("verified payment", email, [LIST.client, LIST.acceleratorApplied]);
      assert.equal((await contact(email)).history.filter((h) => h === "+11").length, 1);
    }),
    check("#10: signed callbacks only, once, however often they arrive", async () => {
      const at = Date.now() + 72 * HOUR;
      const { email, id } = await booked("book", at);
      await expectLists("booking confirmed", email, [LIST.applied, LIST.booked]);
      const e = event("confirmed", id, 1, at, email);
      assert.equal((await booking(e, { sig: "00" })).status, 401);
      assert.equal((await booking(e, { ts: Math.floor(Date.now() / 1000) - 3600 })).status, 401);
      const moved = event("rescheduled", id, 2, at + HOUR, email);
      assert.equal((await booking(moved)).outcome, "applied");
      assert.equal((await booking(moved)).outcome, "repeat");
      assert.equal((await booking(event("rescheduled", id, 1, at, email))).outcome, "stale");
      await settle(email);
      assert.equal((await contact(email)).history.filter((h) => h === "+10").length, 1);
      const timed = (await queue(email)).filter((r) => r.event === "booking.session");
      assert.deepEqual(timed.map((r) => [r.payload.revision, r.status]), [[1, "suppressed"], [1, "suppressed"], [2, "pending"], [2, "pending"]]);
      assert.equal(Date.parse(timed[2].due_at), at - 23 * HOUR);
      assert.equal((await booking(event("cancelled", id, 2, at + HOUR, email))).outcome, "applied");
      await settle(email);
      await expectLists("cancelled", email, [LIST.applied]);
      assert.ok((await queue(email)).every((r) => r.status !== "pending"));
      assert.equal((await booking(event("no_show", id, 2, at + HOUR, email))).outcome, "stale");
      assert.equal((await booking(event("confirmed", `other-${run}`, 1, at, person("nobody")))).status, 422);
    }),
    check("#12 joins 24 hours before", async () => {
      const { email } = await booked("prep", Date.now() + 24 * HOUR + 4000);
      assert.ok(!(await on(email)).includes(LIST.prep24h));
      await sleep(4500);
      await settle(email);
      await expectLists("24 hours before", email, [LIST.applied, LIST.booked, LIST.prep24h]);
    }),
    check("#13 joins an hour before; the 24-hour email is skipped for a late booking", async () => {
      const { email } = await booked("hour", Date.now() + HOUR + 4000);
      await sleep(4500);
      await settle(email);
      await expectLists("one hour before", email, [LIST.applied, LIST.booked, LIST.remind1h]);
    }),
    check("booked with 30 minutes to go: no timed emails at all", async () => {
      const { email } = await booked("late", Date.now() + HOUR / 2);
      assert.equal((await queue(email)).filter((r) => r.event === "booking.session").length, 0);
      await expectLists("late booking", email, [LIST.applied, LIST.booked]);
    }),
    check("#14 and #16: attendance has to be real, and follow-up needs permission", async () => {
      const at = Date.now() + 2 * HOUR;
      const yes = await booked("came", at, { after: "on" }), no = await booked("cameonly", at);
      assert.equal((await booking(event("attended", yes.id, 1, at, yes.email))).outcome, "stale");
      for (const b of [yes, no]) {
        await startNow(b.id);
        assert.equal((await booking(event("attended", b.id, 1, Date.now() - 60_000, b.email))).outcome, "applied");
      }
      await settle(yes.email, no.email);
      await expectLists("attended with permission", yes.email, [LIST.applied, LIST.booked, LIST.attended, LIST.acceleratorFollowup]);
      await expectLists("attended without permission", no.email, [LIST.applied, LIST.booked, LIST.attended]);
      await apply(yes.email, "apply");
      await settle(yes.email);
      await expectLists("then applied for the Accelerator", yes.email, [LIST.applied, LIST.booked, LIST.attended, LIST.acceleratorApplied]);
    }),
    check("#15: a confirmed no-show only", async () => {
      const at = Date.now() + 2 * HOUR;
      const { email, id } = await booked("missed", at);
      await startNow(id);
      const e = event("no_show", id, 1, Date.now() - 60_000, email);
      assert.equal((await booking(e)).outcome, "applied");
      assert.equal((await booking(e)).outcome, "repeat");
      await settle(email);
      await expectLists("missed session", email, [LIST.applied, LIST.booked, LIST.noShow]);
      assert.equal((await contact(email)).history.filter((h) => h === "+15").length, 1);
    }),
  ]);
});

test("books", async () => {
  const [chapter, buyer, reader] = [person("chapter"), person("buyer"), person("reader")];
  const [{ id: book }] = await rows("books", "slug=eq.small-money-big-brand&select=id");
  const buy = async (email) => {
    const [o] = await db("POST", "orders", { reference: randomUUID(), email, first_name: "Ada", last_name: "Obi", total_minor: 1000, status: "success" });
    await db("POST", "payments", { order_id: o.id, book_id: book, amount_minor: 1000, currency: "CAD", provider: "stripe", reference: o.reference, status: "success" }).catch(async (e) => assert.fail(e));
    await commit({ email, outbox: plan.bookPurchased(o.id) });
    await commit({ email, outbox: plan.bookPurchased(o.id) });
  };
  await consent(chapter, "smbb_chapter", "chapter-2026-12");
  await consent(reader, "smbb_chapter", "chapter-2026-12");
  await settle(chapter, reader);
  await expectLists("chapter notes", chapter, [LIST.chapter]);
  await buy(chapter);
  await buy(buyer);
  await consent(reader, "smbb_reader", "reader-2026-12");
  await settle(chapter, buyer, reader);
  await expectLists("opted in, then bought", chapter, [LIST.purchased]);
  assert.equal(await contact(buyer), undefined, "a purchase alone must not reach Brevo");
  await expectLists("reader notes", reader, [LIST.reader]);
  await buy(chapter);
  await settle(chapter);
  assert.equal((await contact(chapter)).listIds.filter((l) => l === LIST.purchased).length, 1);
});

test("Brevo trouble", opts, async (t) => {
  const check = (name, fn) => t.test(name, fn);
  // Brings a waiting retry forward instead of waiting minutes for it.
  const hurry = (email) => db("PATCH", `brevo_outbox?contact=eq.${encodeURIComponent(email)}&status=eq.pending&retry_at=not.is.null`, { retry_at: new Date(0).toISOString() });
  await Promise.all([
    check("busy: tried again later, order kept", async () => {
      const email = person("busy");
      await fail([{ method: "POST", path: "/contacts", email, status: 429 }]);
      await consent(email, "tips", "tips-2026-12");
      await settle(email);
      const [r] = await queue(email);
      assert.deepEqual([r.status, r.tries], ["pending", 1]);
      assert.ok(Date.parse(r.retry_at) > Date.now());
      await hurry(email);
      await settle(email);
      await expectLists("after a retry", email, [LIST.tips]);
    }),
    check("refused: kept for a person to review, not repeated", async () => {
      const email = person("refused");
      await fail([{ method: "POST", path: "/contacts", email, status: 400, message: "Invalid phone" }]);
      await consent(email, "tips", "tips-2026-12");
      await settle(email);
      const [r] = await queue(email);
      assert.deepEqual([r.status, r.note], ["review", "Brevo 400: Invalid phone"]);
    }),
    check("an alert that got no answer is looked up, not sent twice", async () => {
      const email = person("dropped");
      // Both quick tries lose their answer; the first one was accepted.
      const known = (await sink()).mails.length;
      const saved = await commit({ email, request: { id: randomUUID(), kind: "apply", name: "Ada", source: "test", details: {}, status: "new" } });
      await fail([{ method: "POST", path: "/smtp/email", email: saved.id, drop: true }, { method: "POST", path: "/smtp/email", email: saved.id, drop: true }]);
      await commit({ email, outbox: plan.applied(saved.id, "apply") });
      await settle(`alert:${saved.id}`);
      let [r] = await queue(`alert:${saved.id}`);
      assert.deepEqual([r.status, r.unsure], ["pending", true]);
      await hurry(`alert:${saved.id}`);
      await settle(`alert:${saved.id}`);
      [r] = await queue(`alert:${saved.id}`);
      assert.deepEqual([r.status, r.note], ["sent", "Confirmed with Brevo after an unclear send"]);
      assert.equal((await alertsFor(saved.id)).length, 1);
      assert.ok((await sink()).mails.length > known);
    }),
    check("delivery events reach the email log, even out of order", async () => {
      const email = person("events");
      const id = (await apply(email, "apply")).eventID.replace("-SubmitApplication", "");
      await settle(email, `alert:${id}`);
      const [m] = await alertsFor(id);
      const hook = (event, ts) => call("/api/brevo/webhook", { event, email: "alerts@example.test", "message-id": m.id, ts_event: ts }, { headers: { Authorization: "Bearer test-webhook" } });
      await hook("delivered", 1_798_000_100);
      await hook("request", 1_798_000_000);
      await hook("unique_opened", 1_798_000_200);
      const [log] = await rows("email_log", `ref=eq.${id}`);
      assert.deepEqual([log.status, log.delivery, !!log.opened_at, log.kind], ["sent", "delivered", true, "application_alert"]);
    }),
  ]);
});

test("the queue and records are closed to the public", async () => {
  for (const table of ["brevo_outbox", "ce_contacts", "ce_consents", "ce_links", "ce_answers", "ce_bookings", "ce_booking_events", "ce_payments", "ce_attempts", "ce_requests"]) {
    const r = await fetch(`${S.rest}/${table}?select=*&limit=1`, { headers: { Authorization: "Bearer public-test-key" } });
    assert.ok(r.status === 401 || r.status === 403 || (await r.json()).length === 0, `${table} is readable`);
  }
  for (const fn of ["ce_commit", "ce_booking", "brevo_enqueue"]) {
    const r = await fetch(`${S.rest}/rpc/${fn}`, { method: "POST", headers: { Authorization: "Bearer public-test-key", "Content-Type": "application/json" }, body: '{"p":{}}' });
    assert.ok(r.status >= 400, `${fn} is callable`);
  }
  assert.equal((await fetch(`${S.live}/api/cron/brevo-outbox`)).status, 401);
});
