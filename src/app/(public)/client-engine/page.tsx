import type { Metadata } from "next";
import Link from "next/link";
import { pageContent } from "@/lib/site-content/server";
import { Paras, Rich } from "@/components/Rich";
import { LostCalc } from "./EngineParts";
import "../engine.css";

export async function generateMetadata(): Promise<Metadata> {
  const c = await pageContent("clientEngine");
  return { title: c.t("metaTitle"), description: c.t("metaDescription"), alternates: { canonical: "/client-engine" } };
}

// Plays the invite video: YouTube and Vimeo links embed, any other https link plays as a file.
function videoEmbed(url: string) {
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,20})/);
  if (yt) return { kind: "frame" as const, src: `https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0` };
  const vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vm) return { kind: "frame" as const, src: `https://player.vimeo.com/video/${vm[1]}` };
  if (/^https:\/\/\S+$/.test(url)) return { kind: "file" as const, src: url };
  return null;
}

// The Client Engine page, in the preview order: problem, methodology, cost, next step, the Accelerator, the strategist.
// All wording is in Admin > Website pages > Client Engine.
export default async function ClientEnginePage() {
  const c = await pageContent("clientEngine");
  const video = videoEmbed(c.t("videoUrl").trim());
  // Heading: first line in ink, everything after the line break in orange (as in the preview design).
  const [titleTop, ...titleRest] = c.t("title").split("\n");
  const titleAccent = titleRest.join(" ").replace(/\*/g, "").trim();
  // The last part of the note ("Explore the six-week Accelerator") links down to the Accelerator section.
  const note = c.t("heroNote");
  const cut = note.lastIndexOf(" · ");
  const noteHead = cut === -1 ? note : note.slice(0, cut + 3);
  const noteLink = cut === -1 ? "" : note.slice(cut + 3);
  return (
    <div className="ge">
      <section className="ge-hero">
        <div className="ge-hero-card">
        <div className="ge-hero-main">
          <p className="ge-eyebrow">
            {c.t("eyebrow")} · {c.t("pillBold")}
          </p>
          <h1>
            <Rich text={titleTop} />
            {titleAccent ? <span className="ge-h1-accent">{titleAccent}</span> : null}
          </h1>
          <p className="ge-lead">{c.t("lead")}</p>
          <div className="ge-chips">
            <Link href="/scorecard" className="ge-btn">
              {c.t("heroButton1")}
            </Link>
            <Link href="/breakthrough" className="ge-btn is-line">
              {c.t("heroButton2")}
            </Link>
          </div>
          <p className="ge-small">
            {noteHead}
            {noteLink ? (
              <a href="#accelerator" className="ge-hero-link">
                {noteLink}
              </a>
            ) : null}
          </p>
        </div>

        <div className="ge-vcard">
          <figure className="ge-video ge-vposter">
            {video?.kind === "frame" ? (
              <iframe src={video.src} title={c.t("videoLabel")} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" loading="lazy" />
            ) : video?.kind === "file" ? (
              <video src={video.src} controls preload="metadata" playsInline aria-label={c.t("videoLabel")} />
            ) : (
              <>
                <img src="/author/george-office.webp" alt="George Ogunbande at his desk, video poster" />
                <span className="ge-vtag">{c.t("videoLabel")}</span>
                <figcaption>
                  <b>George Ogunbande</b>
                  <span>Author · Speaker · Systems Builder</span>
                </figcaption>
              </>
            )}
          </figure>
          <div className="ge-vbody">
            <p className="ge-eyebrow">{c.t("vidEyebrow")}</p>
            <h2>{c.t("vidTitle")}</h2>
            <p>{c.t("vidText")}</p>
            <details>
              <summary>{c.t("vidOutlineLabel")}</summary>
              <div>
                <Paras text={c.t("vidOutline")} />
              </div>
            </details>
          </div>
        </div>
        </div>
      </section>

      <section className="ge-band">
        <div className="ge-wrap" style={{ gap: 32 }}>
          <div className="ge-head">
            <p className="ge-eyebrow">{c.t("leaksEyebrow")}</p>
            <h2 className="ge-h2">{c.t("leaksTitle")}</h2>
            <p className="ge-lead">{c.t("leaksText")}</p>
          </div>
          <div className="ge-row">
            {c.i("leaks").map((l) => (
              <div key={l.title} className="ge-tile">
                <small>{l.tag}</small>
                <h3>{l.title}</h3>
                <p>{l.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="ge-wrap">
        <div className="ge-head">
          <p className="ge-eyebrow">{c.t("howEyebrow")}</p>
          <h2 className="ge-h2">{c.t("howTitle")}</h2>
          <p className="ge-lead">{c.t("howText")}</p>
        </div>
        <div className="ge-row">
          {c.i("how").map((s) => (
            <div key={s.title} className="ge-tile" style={{ gap: 8 }}>
              <small style={{ fontWeight: 700 }}>{s.tag}</small>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </div>
          ))}
        </div>
        <Link href="/scorecard" className="ge-btn ge-start">
          {c.t("howButton")}
        </Link>
      </section>

      <section className="ge-band">
        <div className="ge-wrap" style={{ gap: 32 }}>
          <div className="ge-head">
            <p className="ge-eyebrow">{c.t("costEyebrow")}</p>
            <h2 className="ge-h2">{c.t("costTitle")}</h2>
            <p className="ge-lead">{c.t("costText")}</p>
          </div>
          <LostCalc t={{ lost: c.t("calcLost"), sale: c.t("calcSale"), result: c.t("calcResult"), year: c.t("calcYear"), note: c.t("calcNote") }} />
        </div>
      </section>

      <section className="ge-wrap">
        <div className="ge-head">
          <p className="ge-eyebrow">{c.t("nextEyebrow")}</p>
          <h2 className="ge-h2">{c.t("nextTitle")}</h2>
          <p className="ge-lead">{c.t("nextText")}</p>
        </div>
        <div className="ge-row">
          {c.i("next").map((n, i) => (
            <div key={n.title} className="ge-tile ge-next">
              <small style={{ fontWeight: 700 }}>{n.tag}</small>
              <h3>{n.title}</h3>
              <p>{n.text}</p>
              <Link href={n.href || "/scorecard"} className={`ge-btn${i === 0 ? "" : " is-line"}`}>
                {n.button}
              </Link>
            </div>
          ))}
        </div>
      </section>

      <section id="accelerator" className="ge-dark" style={{ scrollMarginTop: 60 }}>
        <div className="ge-wrap" style={{ gap: 40, paddingTop: 80, paddingBottom: 80 }}>
          <div className="ge-row" style={{ gap: 40, alignItems: "flex-start" }}>
            <div className="ge-col" style={{ gap: 20 }}>
              <p className="ge-eyebrow is-muted">{c.t("accEyebrow")}</p>
              <h2 className="ge-h2" style={{ fontSize: 40 }}>
                <Rich text={c.t("accTitle")} />
              </h2>
              <p className="ge-lead">{c.t("accLead")}</p>
              <div className="ge-col" style={{ gap: 12 }}>
                {c.i("phases").map((ph) => (
                  <div key={ph.tag} className="ge-box">
                    <h3>{ph.tag}</h3>
                    <p className="ge-dim" style={{ fontSize: 15, lineHeight: 1.55 }}>
                      {ph.text}
                    </p>
                  </div>
                ))}
              </div>
            </div>
            <div className="ge-box" style={{ gap: 12, padding: 28 }}>
              <p className="ge-eyebrow is-muted" style={{ fontSize: 12 }}>
                {c.t("accCardEyebrow")}
              </p>
              <p className="ge-price">{c.t("price")}</p>
              <p className="ge-dim" style={{ fontSize: 15, lineHeight: 1.6 }}>
                {c.t("accCardText")}
              </p>
              <ul className="ge-list">
                {c.l("accItems").map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
              <Link href="/accelerator" className="ge-pillbtn ge-start">
                {c.t("accButton")}
              </Link>
              <p className="ge-faint" style={{ fontSize: 13 }}>
                {c.t("accNote")}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="ge-wrap" style={{ gap: 40 }}>
        <img src="/author/george-stage.webp" alt="George Ogunbande on stage: Author, Speaker, Systems Builder. People, Systems, Growth." className="ge-host-img" loading="lazy" />
        <div className="ge-head" style={{ gap: 16 }}>
          <p className="ge-eyebrow">{c.t("hostEyebrow")}</p>
          <h2 className="ge-h2">{c.t("hostTitle")}</h2>
          <div className="ge-lead">
            <Paras text={c.t("hostBody")} />
          </div>
          <Link href="/about" className="ge-btn is-line ge-start">
            {c.t("hostButton")}
          </Link>
        </div>
      </section>

      <section className="ge-wrap ge-narrow" style={{ maxWidth: 860, gap: 20 }}>
        <p className="ge-eyebrow">{c.t("faqEyebrow")}</p>
        <h2 className="ge-h2" style={{ fontSize: 34 }}>
          {c.t("faqTitle")}
        </h2>
        <p className="ge-lead">{c.t("faqText")}</p>
        {c.i("faq").map((f) => (
          <div key={f.q} className="ge-faq">
            <b>{f.q}</b>
            <span>{f.a}</span>
          </div>
        ))}
      </section>

      <section className="ge-final">
        <div className="ge-wrap">
          <span className="ge-small" style={{ fontSize: 13, letterSpacing: "0.14em", textTransform: "uppercase" }}>
            {c.t("finalEyebrow")}
          </span>
          <h2>{c.t("finalTitle")}</h2>
          <span className="ge-small" style={{ fontSize: 15 }}>
            {c.t("finalText")}
          </span>
          <div className="ge-chips">
            <Link href="/scorecard" className="ge-btn">
              {c.t("finalButton1")}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
