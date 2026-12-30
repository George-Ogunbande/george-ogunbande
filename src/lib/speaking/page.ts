import "server-only";
import { EMAIL } from "@/app/(public)/content";
import { siteUrl } from "@/lib/email/site";
import { pageContent } from "@/lib/site-content/server";

// George's supplied Speaking page. It has its own header, footer and styles (public/speaking), so it is served as a
// complete document instead of inside the site layout. The wording is edited in Admin > Website pages > Speaking.
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const lines = (s: string) => esc(s).replace(/\n/g, "<br>");
// *words* become the italic accent. "after" is added inside it (the hero's brush underline).
const rich = (s: string, after = "") => lines(s).replace(/\*([^*]+)\*/g, `<em>$1${after}</em>`);
const plain = (s: string) => esc(s.replace(/\*/g, "").replace(/\s*\n\s*/g, " ").trim());

const ARROW = `<svg aria-hidden="true"><use href="#arrow"/></svg>`;
const DOWN = `<svg aria-hidden="true"><use href="#down"/></svg>`;
const PLAY = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3v18l15-9z" fill="currentColor"/></svg>`;
const UNDERLINE = `<svg viewBox="0 0 300 30" preserveAspectRatio="none" aria-hidden="true"><path d="M1 23Q103 -7 266 8L299 14 267 12 291 16Q128 5 8 29L15 25Z M64 22Q170 4 265 18Q158 12 64 22"/></svg>`;
const FORMAT_ICONS = [
  `<rect x="16" y="3" width="16" height="28" rx="8"/><path d="M9 21v2a15 15 0 0 0 30 0v-2M24 38v6M17 44h14M16 13h5m-5 6h5m6-6h5m-5 6h5"/>`,
  `<path d="M16 32 5 39l2-11a14 14 0 0 1-4-10C3 0 35 0 35 18c0 8-8 15-19 14Z"/><path d="M35 19c12 2 13 13 7 19l1 7-9-5c-6 1-12-1-14-8M12 16h14M12 22h8"/>`,
  `<path d="M3 5h42v5H3zM6 10v22h36V10M24 32v12M15 44l9-12 9 12M13 25l7-7 6 5 9-9m-7 0h7v7"/>`,
];

export async function speakingHtml() {
  const c = await pageContent("speaking");
  const base = siteUrl();
  const title = plain(c.t("metaTitle"));
  const description = plain(c.t("metaDescription"));
  const logo = `<a class="logo" href="/"><img src="/scorecard/logo.png" alt="">George Ogunbande</a>`;
  const book = (label: string) => `<a class="btn" href="/book">${esc(label)} ${ARROW}</a>`;

  return `<!doctype html>
<html lang="en-CA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${base}/speaking">
<meta property="og:type" content="website">
<meta property="og:url" content="${base}/speaking">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:image" content="${base}/speaking/share.jpg">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/scorecard/logo.png">
<link rel="stylesheet" href="/speaking/style.css">
</head>
<body id="top">
<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0" aria-hidden="true"><defs>
<symbol id="arrow" viewBox="0 0 24 24"><path d="M5 19 19 5M5 5h14v14"/></symbol>
<symbol id="down" viewBox="0 0 24 24"><path d="M12 2v19M4 13l8 8 8-8"/></symbol>
</defs></svg>
<header><div class="wrap bar">
${logo}
<nav id="nav" aria-label="Main"><a href="/">Home</a><a href="/client-engine">Client Engine</a><a href="/books">Books</a><a aria-current="page" href="#top">Speaking</a><a href="/about">About</a></nav>
${book("Book George")}
<button aria-label="Menu" aria-controls="nav" aria-expanded="false" id="menu"><svg viewBox="0 0 24 24"><path d="M2 8h20M2 16h20"/></svg></button>
</div></header>
<main>
<section class="hero">
<div class="art"><img src="/speaking/stage.webp" alt="George Ogunbande speaking on stage under spotlights"></div>
<div class="wrap"><div class="intro">
<div class="label">${esc(c.t("heroEyebrow"))}</div>
<h1>${rich(c.t("heroTitle"), UNDERLINE)}</h1>
<p>${rich(c.t("heroLead"))}</p>
<div class="actions">${book(c.t("heroCta1"))}<a class="more" href="#reel">${esc(c.t("heroTrailer"))} ${PLAY}</a></div>
</div></div>
</section>
<section id="reel" class="watch">
<div class="wrap">
<div class="watchhead"><div><div class="label">${esc(c.t("reelEyebrow"))}</div><h2>${rich(c.t("reelTitle"))}</h2></div><a class="more" href="#topics">${esc(c.t("heroCta2"))} ${DOWN}</a></div>
<video controls playsinline preload="metadata" aria-label="George Ogunbande speaking on stage" poster="/speaking/speaker.jpg" width="1280" height="720" src="/speaking/speaker.mp4"></video>
<details><summary>Read the transcript</summary>
${c
  .t("reelTranscript")
  .split(/\n+/)
  .filter((p) => p.trim())
  .map((p) => `<p>${rich(p.trim())}</p>`)
  .join("\n")}
</details>
</div>
</section>
<section class="wrap formats" aria-label="Speaking formats">
${c
  .i("formats")
  .map((f, i) => `<article><svg viewBox="0 0 48 48" aria-hidden="true">${FORMAT_ICONS[i % FORMAT_ICONS.length]}</svg><div><h2>${esc(f.title ?? "")}</h2><p>${rich(f.text ?? "")}</p></div></article>`)
  .join("\n")}
</section>
<section id="topics" class="wrap split">
<div><div class="label">${esc(c.t("talksEyebrow"))}</div><h2>${rich(c.t("talksTitle"))}</h2><p>${rich(c.t("talksAside"))}</p></div>
<div class="list">
${c
  .i("talks")
  .map((t, i) => `<details${i === 0 ? " open" : ""}><summary>${esc(t.title ?? "")}</summary><p>${rich(t.text ?? "")}</p></details>`)
  .join("\n")}
</div>
</section>
<section class="kit"><div class="wrap split"><img src="/speaking/stage.webp" loading="lazy" width="1671" height="941" alt="George Ogunbande, Author, Speaker, Systems Builder. People. Systems. Growth."><div><div class="label">${esc(c.t("bioEyebrow"))}</div><h2>${rich(c.t("bioTitle"))}</h2><p id="bio">${rich(c.t("bio"))}</p>
<div class="actions"><button id="copy">Copy bio <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M5 16H3V3h13v2"/></svg></button><a href="/speaking/stage.webp" download="George-Ogunbande-Speaker.webp">Download graphic ${DOWN}</a></div><small role="status"></small></div></div></section>
<section class="end wrap"><div class="label">${esc(c.t("endEyebrow"))}</div><h2>${rich(c.t("endTitle"))}</h2><p>${rich(c.t("endText"))}</p>
<div class="actions">${book(c.t("heroCta1"))}<a class="more" href="mailto:${EMAIL}">${EMAIL}</a></div></section>
</main>
<footer><div class="wrap bar">${logo}<span>People. Systems. Growth.</span><a href="#top">Back to top ↑</a></div></footer>
<script src="/speaking/page.js"></script>
</body></html>
`;
}
