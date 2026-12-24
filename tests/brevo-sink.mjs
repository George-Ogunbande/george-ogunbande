// A stand-in for Brevo's API, for test runs only. It keeps contacts and emails in memory and delivers nothing.
// GET /__state shows what it received, POST /__fail queues failures, POST /__contact changes a contact by hand.
import http from "node:http";
import { randomUUID } from "node:crypto";

export function brevoSink(port) {
  const contacts = new Map();
  const mails = [];
  const calls = [];
  const keys = new Set();
  let failures = [];
  const send = (res, status, body) => res.writeHead(status, { "content-type": "application/json" }).end(body === undefined ? "" : JSON.stringify(body));
  const contact = (email) => {
    if (!contacts.has(email)) contacts.set(email, { email, attributes: {}, listIds: [], listUnsubscribed: [], emailBlacklisted: false, history: [] });
    return contacts.get(email);
  };

  const server = http.createServer(async (req, res) => {
    const chunks = [];
    for await (const c of req) chunks.push(c);
    const body = chunks.length ? JSON.parse(Buffer.concat(chunks)) : null;
    const url = new URL(req.url, "http://sink");
    const path = url.pathname;
    if (path === "/__state") return send(res, 200, { contacts: Object.fromEntries(contacts), mails, calls });
    if (path === "/__fail") return failures.push(...body), send(res, 200, {});
    if (path === "/__contact") return Object.assign(contact(body.email), body), send(res, 200, {});

    calls.push({ at: Date.now(), method: req.method, path: decodeURIComponent(path), body });
    // A failure is { method, path (part of it), status } to refuse, or { ..., drop: true } to accept and never answer.
    const f = failures.find((x) => x.method === req.method && decodeURIComponent(path).includes(x.path) && (!x.email || JSON.stringify(body).includes(x.email)));
    if (f) failures = failures.filter((x) => x !== f);
    if (f && !f.drop) return send(res, f.status, { code: "test", message: f.message ?? "refused by the test" });
    const answer = (status, data) => (f ? req.socket.destroy() : send(res, status, data));

    if (path === "/smtp/email") {
      const key = body.headers?.idempotencyKey;
      if (key && keys.has(key)) return answer(400, { code: "duplicate_parameter", message: "already used" });
      if (key) keys.add(key);
      const all = (body.messageVersions ?? [{}]).map((v) => ({ id: `<${randomUUID()}@sink>`, sender: body.sender, tags: body.tags, headers: body.headers, subject: body.subject, htmlContent: body.htmlContent, textContent: body.textContent, replyTo: body.replyTo, to: body.to, ...v }));
      mails.push(...all);
      return answer(201, all.length > 1 ? { messageIds: all.map((m) => m.id) } : { messageId: all[0].id });
    }
    if (path === "/smtp/statistics/events") {
      const tags = JSON.parse(url.searchParams.get("tags") ?? "[]");
      return answer(200, { events: mails.filter((m) => m.tags?.some((t) => tags.includes(t))).map((m) => ({ messageId: m.id, event: "requests" })) });
    }
    if (path === "/contacts" && req.method === "POST") {
      const c = contact(body.email);
      Object.assign(c.attributes, body.attributes);
      for (const l of body.listIds ?? []) if (!c.listIds.includes(l)) c.listIds.push(l), c.history.push(`+${l}`);
      return answer(204);
    }
    if (path.startsWith("/contacts/")) {
      const c = contacts.get(decodeURIComponent(path.slice(10)));
      if (!c) return answer(404, { code: "document_not_found", message: "Contact does not exist" });
      if (req.method === "GET") return answer(200, c);
      for (const l of body.unlinkListIds ?? []) if (c.listIds.includes(l)) (c.listIds = c.listIds.filter((x) => x !== l)), c.history.push(`-${l}`);
      return answer(204);
    }
    answer(404, { message: "not in the test sink" });
  });
  return new Promise((ok) => server.listen(port, "127.0.0.1", () => ok(server)));
}
