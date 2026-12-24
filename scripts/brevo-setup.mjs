// Prepares George's Brevo account for the site. Shows what it would change and stops there, unless --apply is given.
// It never sends an email, never touches contacts, and never activates or edits an automation.
//
//   BREVO_KEY=... node scripts/brevo-setup.mjs                          show everything
//   BREVO_KEY=... node scripts/brevo-setup.mjs attributes --apply      create the missing contact attribute
//   BREVO_KEY=... MAILING_ADDRESS="..." REPLY_TO=... node scripts/brevo-setup.mjs templates --apply
//   BREVO_KEY=... BREVO_WEBHOOK_TOKEN=... PUBLIC_ORIGIN=https://... node scripts/brevo-setup.mjs webhooks --apply
//
// MAILING_ADDRESS must be the business address or PO box George approved. Every template is copied to brevo-backups/
// before it is changed.
import { mkdirSync, writeFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

const RESUME = '{{ contact.SCORECARD_RESUME_URL|default:"https://georgeogunbande.com/scorecard" }}';
const ATTRIBUTES = { FIRSTNAME: "text", SCORECARD_SCORE: "float", SCORECARD_PRIORITY: "text", SCORECARD_RESUME_URL: "text" };
const WEBHOOKS = {
  transactional: ["request", "deferred", "delivered", "softBounce", "hardBounce", "blocked", "invalid", "spam", "opened", "uniqueOpened", "click", "unsubscribed"],
  marketing: ["spam", "hardBounce", "unsubscribed"],
};

// What one template needs. Pure, so the tests run it on copies.
export function fixTemplate({ htmlContent, replyTo }, { address, reply }) {
  const did = [];
  let html = htmlContent;
  const swap = (from, to, what) => {
    if (!html.includes(from)) return;
    html = html.split(from).join(to);
    did.push(what);
  };
  if (address) {
    const safe = address.replace(/&/g, "&amp;").replace(/</g, "&lt;");
    swap("gogunbande@gmail.com", safe, "Gmail footer replaced with the business address");
    swap("[Business mailing address required]", safe, "address placeholder filled in");
  }
  // href values use double quotes, so the default inside the tag takes single ones.
  swap('href="https://georgeogunbande.com/scorecard#quiz"', `href="${RESUME.replace(/"/g, "'")}"`, "button opens the saved scorecard");
  const patch = html === htmlContent ? {} : { htmlContent: html };
  if (reply && replyTo !== reply) {
    patch.replyTo = reply;
    did.push(`reply address set to ${reply}`);
  }
  const left = [/gogunbande@gmail\.com/, /\[Business mailing address required\]/].filter((r) => r.test(html)).length;
  return { patch, did, left };
}

async function main() {
  const key = process.env.BREVO_KEY || process.env.BREVO_API_KEY;
  if (!key) throw new Error("Set BREVO_KEY first.");
  const args = process.argv.slice(2);
  const apply = args.includes("--apply");
  const wanted = args.filter((a) => !a.startsWith("--"));
  const doing = (part) => !wanted.length || wanted.includes(part);
  if (apply && !wanted.length) throw new Error("Say what to apply: attributes, templates or webhooks.");
  const base = process.env.BREVO_API_URL || "https://api.brevo.com/v3";
  const call = async (method, path, body) => {
    const res = await fetch(base + path, { method, headers: { "api-key": key, accept: "application/json", "Content-Type": "application/json" }, body: body && JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${data.message ?? ""}`);
    return data;
  };
  const step = async (label, run) => {
    if (!apply) return console.log(`  would: ${label}`);
    await run();
    console.log(`  done: ${label}`);
  };

  if (doing("attributes")) {
    console.log("Contact attributes");
    const { attributes } = await call("GET", "/contacts/attributes");
    for (const [name, type] of Object.entries(ATTRIBUTES)) {
      if (attributes.some((a) => a.name === name && a.category === "normal")) console.log(`  ok: ${name}`);
      else await step(`create ${name} (${type})`, () => call("POST", `/contacts/attributes/normal/${name}`, { type }));
    }
  }

  if (doing("templates")) {
    console.log("Templates");
    const address = process.env.MAILING_ADDRESS?.trim();
    const reply = process.env.REPLY_TO?.trim();
    if (!address) console.log("  MAILING_ADDRESS is not set, so footers are left as they are");
    const { templates } = await call("GET", "/smtp/templates?limit=1000&sort=asc");
    const dir = `brevo-backups/${new Date().toISOString().replace(/[:.]/g, "-")}`;
    for (const { id } of templates) {
      const t = await call("GET", `/smtp/templates/${id}`);
      const { patch, did, left } = fixTemplate(t, { address, reply });
      if (did.length)
        await step(`#${id} "${t.subject}": ${did.join("; ")}`, async () => {
          mkdirSync(dir, { recursive: true });
          writeFileSync(`${dir}/${id}.json`, JSON.stringify(t, null, 2));
          await call("PUT", `/smtp/templates/${id}`, patch);
        });
      else console.log(`  ${left ? "needs an address" : "ok"}: #${id} "${t.subject}"`);
    }
  }

  if (doing("webhooks")) {
    console.log("Webhooks");
    const origin = process.env.PUBLIC_ORIGIN;
    const token = process.env.BREVO_WEBHOOK_TOKEN;
    if (!origin?.startsWith("https://") || !token) console.log("  Set PUBLIC_ORIGIN (https) and BREVO_WEBHOOK_TOKEN to check these");
    else
      for (const [type, events] of Object.entries(WEBHOOKS)) {
        const url = `${origin}/api/brevo/webhook`;
        const { webhooks } = await call("GET", `/webhooks?type=${type}`).catch((e) => (/ 404 /.test(e.message) ? { webhooks: [] } : Promise.reject(e)));
        if (webhooks.some((w) => w.url === url)) console.log(`  ok: ${type}`);
        else await step(`create the ${type} webhook to ${url}`, () => call("POST", "/webhooks", { type, url, events, description: "Site email log and unsubscribes", auth: { type: "bearer", token } }));
      }
  }
  if (!apply) console.log("\nNothing was changed. Add --apply with a part name to make changes.");
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? "").href)
  main().catch((e) => {
    console.error(e.message);
    process.exit(1);
  });
