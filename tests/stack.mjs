// Runs the whole site on this machine against a throwaway database and a stand-in for Brevo, for tests/flow.test.mjs.
// Nothing here can reach George's Supabase project or Brevo account: every key and address is replaced.
//
//   TEST_PG=postgres://authenticator@127.0.0.1:5432/scolar_check POSTGREST=/path/to/postgrest node tests/stack.mjs
//
// The database needs schema.sql and every migration applied. Two copies of the site start: one with delivery on
// hold (3198), one with it on (3199). Add --no-build to reuse the last build.
import { spawn } from "node:child_process";
import { createSign, generateKeyPairSync, randomUUID } from "node:crypto";
import { mkdtempSync, writeFileSync } from "node:fs";
import http from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { brevoSink } from "./brevo-sink.mjs";

const { TEST_PG, POSTGREST = "postgrest" } = process.env;
if (!TEST_PG || !/@(127\.0\.0\.1|localhost)[:/]/.test(TEST_PG)) throw new Error("TEST_PG must point at a database on this machine.");
const GATEWAY = 54421, REST = 54422, SINK = 54423, HELD = 3198, LIVE = 3199;
const dir = mkdtempSync(join(tmpdir(), "george-stack-"));

// Sign-in tokens, made with a key that exists only for this run.
const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
const jwk = { ...publicKey.export({ format: "jwk" }), kid: "test", alg: "ES256", use: "sig", key_ops: ["verify"] };
const b64 = (v) => Buffer.from(typeof v === "string" ? v : JSON.stringify(v)).toString("base64url");
const now = Math.floor(Date.now() / 1000);
function token(claims) {
  const head = `${b64({ alg: "ES256", kid: "test", typ: "JWT" })}.${b64({ aud: "authenticated", iat: now, exp: now + 86_400, ...claims })}`;
  return `${head}.${createSign("SHA256").update(head).sign({ key: privateKey, dsaEncoding: "ieee-p1363" }, "base64url")}`;
}
const admin = { id: "00000000-0000-4000-8000-00000000a001", email: "staff@example.test" };
const user = { ...admin, aud: "authenticated", role: "authenticated", app_metadata: { provider: "email", providers: ["email"] }, user_metadata: {}, factors: [], created_at: new Date().toISOString() };
const access = token({ sub: admin.id, email: admin.email, role: "authenticated", aal: "aal1", session_id: randomUUID(), app_metadata: user.app_metadata, user_metadata: {}, amr: [] });
const session = { access_token: access, token_type: "bearer", expires_in: 86_400, expires_at: now + 86_400, refresh_token: "test", user };
const service = token({ role: "service_role" });

writeFileSync(join(dir, "jwks.json"), JSON.stringify({ keys: [jwk] }));
writeFileSync(join(dir, "postgrest.conf"), `db-uri = "${TEST_PG}"\ndb-schemas = "public"\ndb-anon-role = "anon"\njwt-secret = "@${join(dir, "jwks.json")}"\njwt-aud = "authenticated"\nserver-host = "127.0.0.1"\nserver-port = ${REST}\nlog-level = "crit"\n`);

const children = [];
const stop = () => (children.forEach((c) => c.kill()), process.exit());
process.on("SIGINT", stop).on("SIGTERM", stop);
const run = (cmd, args, env) => {
  const c = spawn(cmd, args, { stdio: ["ignore", "inherit", "inherit"], env: { ...process.env, ...env } });
  children.push(c);
  return c;
};

await brevoSink(SINK);
http
  .createServer((req, res) => {
    const json = (v) => res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(v));
    if (req.url.startsWith("/auth/v1/.well-known/jwks.json")) return json({ keys: [jwk] });
    if (req.url.startsWith("/auth/v1/user")) return json(user);
    if (req.url.startsWith("/auth/v1/")) return json(session);
    if (!req.url.startsWith("/rest/v1")) return res.writeHead(404).end("{}");
    const headers = { ...req.headers, host: `127.0.0.1:${REST}` };
    // The public key is not a token; PostgREST treats a missing one as a signed-out visitor.
    if (headers.authorization === "Bearer public-test-key") delete headers.authorization;
    const up = http.request({ host: "127.0.0.1", port: REST, method: req.method, path: req.url.slice(8) || "/", headers }, (r) => (res.writeHead(r.statusCode, r.headers), r.pipe(res)));
    up.on("error", () => res.writeHead(502).end("{}"));
    req.pipe(up);
  })
  .listen(GATEWAY, "127.0.0.1");
run(POSTGREST, [join(dir, "postgrest.conf")]);

const env = {
  NEXT_PUBLIC_SUPABASE_URL: `http://127.0.0.1:${GATEWAY}`, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "public-test-key", SUPABASE_SECRET_KEY: service, SUPABASE_ACCESS_TOKEN: "",
  NEXT_PUBLIC_SITE_URL: `http://127.0.0.1:${LIVE}`, PUBLIC_ORIGIN: `http://127.0.0.1:${LIVE}`,
  BREVO_KEY: "test", BREVO_API_KEY: "", BREVO_API_URL: `http://127.0.0.1:${SINK}`, BREVO_WEBHOOK_TOKEN: "test-webhook", BOOKING_CALLBACK_SECRET: "test-booking", CRON_SECRET: "test-cron",
  EMAIL_FROM: "george@example.test", ALERT_RECIPIENT: "alerts@example.test", EMAIL_REPLY_TO: "", CONTACT_INBOX: "inbox@example.test",
  META_PIXEL_ID: "", META_TOKEN: "", NEXT_PUBLIC_META_PIXEL_ID: "", FLOW_BOOKING_URL: "", STRIPE_SECRET_KEY: "", PAYSTACK_SECRET_KEY: "", CLOUDFLARE_AI_TOKEN: "", FIRECRAWL_API_KEY: "", R2_SECRET_ACCESS_KEY: "test",
};
const next = join("node_modules", ".bin", "next");
if (!process.argv.includes("--no-build")) {
  const code = await new Promise((ok) => run(next, ["build"], env).on("exit", ok));
  if (code) stop();
}
run(next, ["start", "-p", String(HELD), "-H", "127.0.0.1"], { ...env, EMAIL_DELIVERY: "" });
run(next, ["start", "-p", String(LIVE), "-H", "127.0.0.1"], { ...env, EMAIL_DELIVERY: "on" });
writeFileSync(process.env.TEST_STACK_FILE ?? join(tmpdir(), "george-stack.json"), JSON.stringify({ rest: `http://127.0.0.1:${GATEWAY}/rest/v1`, sink: `http://127.0.0.1:${SINK}`, held: `http://127.0.0.1:${HELD}`, live: `http://127.0.0.1:${LIVE}`, service, admin, cookie: `sb-127-auth-token=base64-${b64(session)}` }));
console.log("stack ready");
