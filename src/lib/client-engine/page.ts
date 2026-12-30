import "server-only";
import { acceleratorHtml } from "./accelerator";
import { shell } from "./shell";

// Serves the supplied single-page shell. app.js picks the screen from the path and hash. The Accelerator is a page of
// its own, with its own styles and script.
const meta: Record<string, [string, string]> = {
  "/client-engine": ["The Client Engine | George Ogunbande", "Find where your business is losing clients, then fix the system behind it."],
  "/scorecard": ["The Client Engine Scorecard | George Ogunbande", "Twelve questions. Find out where your business may be losing clients."],
  "/breakthrough": ["Breakthrough Session | George Ogunbande", "A free 30-minute session with George to review your Client Engine score."],
  "/accelerator": ["Client Engine Accelerator | George Ogunbande", "Work one-on-one with George Ogunbande for six weeks to build a practical way to track enquiries, follow up on quotes and bring clients back."],
};

export function funnelPage(path: keyof typeof meta | string) {
  const [title, description] = meta[path] ?? meta["/scorecard"];
  const head =
    `<meta name="description" content="${description}"><meta property="og:title" content="${title}">` +
    `<meta property="og:description" content="${description}">` +
    `<meta name="twitter:card" content="summary">`;
  const html = (path === "/accelerator" ? acceleratorHtml : shell).replace(/<title>[^<]*<\/title>/, `<title>${title}</title>${head}`);
  return new Response(html, {
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "public, max-age=0, must-revalidate",
      "referrer-policy": "no-referrer",
      "x-content-type-options": "nosniff",
    },
  });
}
