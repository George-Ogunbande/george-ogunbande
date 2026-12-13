import type { Metadata } from "next";
import Link from "next/link";
import { pageContent } from "@/lib/site-content/server";
import { Rich } from "@/components/Rich";
import { ApplyForm, LostCalc, WhoTabs } from "./EngineParts";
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

// The Client Engine page (scorecard first): free scorecard, free 15-minute leak audit, then the done-with-you
// Install with its founding-spot application. All wording is in Admin > Website pages > Client Engine.
export default async function ClientEnginePage() {
  const c = await pageContent("clientEngine");
  const video = videoEmbed(c.t("videoUrl").trim());
  return (
    <div className="ge">
      <div className="ge-topbar">
        <span>{c.t("barText")}</span>
        <Link href="/scorecard" className="ge-pillbtn">
          {c.t("barButton")}
        </Link>
      </div>

      <section className="ge-wrap ge-hero">
        <div className="ge-hero-main">
          <div className="ge-badge">
            <i aria-hidden="true" />
            <span>
              <b>{c.t("pillBold")}</b> · {c.t("pillText")}
            </span>
          </div>
          <p className="ge-eyebrow">{c.t("eyebrow")}</p>
          <h1>
            <Rich text={c.t("title")} />
          </h1>
          <figure className="ge-video" style={{ margin: 0 }}>
            {video?.kind === "frame" ? (
              <iframe src={video.src} title={c.t("videoLabel")} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" loading="lazy" />
            ) : video?.kind === "file" ? (
              <video src={video.src} controls preload="metadata" playsInline aria-label={c.t("videoLabel")} />
            ) : (
              <>
                <img src="/author/george-stage.webp" alt="George Ogunbande on stage" />
                <figcaption>{c.t("videoLabel")}</figcaption>
              </>
            )}
          </figure>
        </div>

        <div id="form" className="ge-card">
          <p className="ge-eyebrow" style={{ fontSize: 12, color: "#5f686c" }}>
            {c.t("startEyebrow")}
          </p>
          <h2>{c.t("startTitle")}</h2>
          <Link href="/scorecard" className="ge-option">
            <b>{c.t("step1Title")}</b>
            <span>{c.t("step1Text")}</span>
          </Link>
          <Link href="/leak-audit" className="ge-option">
            <b>{c.t("step2Title")}</b>
            <span>{c.t("step2Text")}</span>
          </Link>
          <Link href="/leak-audit" className="ge-btn">
            {c.t("startButton")}
          </Link>
          <p className="ge-small">
            {c.t("waitlistLead")} <Link href="/client-engine/workshop">{c.t("waitlistLink")}</Link>
          </p>
        </div>
      </section>

      <section className="ge-band">
        <div className="ge-wrap" style={{ gap: 32 }}>
          <div className="ge-head">
            <p className="ge-eyebrow">{c.t("leaksEyebrow")}</p>
            <h2 className="ge-h2">{c.t("leaksTitle")}</h2>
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
          <LostCalc t={{ lost: c.t("calcLost"), sale: c.t("calcSale"), result: c.t("calcResult"), year: c.t("calcYear"), note: c.t("calcNote") }} />
        </div>
      </section>

      <section className="ge-wrap">
        <div className="ge-head">
          <p className="ge-eyebrow">{c.t("whoEyebrow")}</p>
          <h2 className="ge-h2">{c.t("whoTitle")}</h2>
        </div>
        <WhoTabs items={c.i("who").map((w) => ({ label: w.label, text: w.text }))} prefix={c.t("whoPrefix")} button={c.t("whoButton")} />
      </section>

      <section className="ge-band">
        <div className="ge-wrap">
          <div className="ge-head">
            <p className="ge-eyebrow">{c.t("howEyebrow")}</p>
            <h2 className="ge-h2">{c.t("howTitle")}</h2>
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
        </div>
      </section>

      <section className="ge-wrap" style={{ gap: 40 }}>
        <img src="/author/george-stage.webp" alt="George Ogunbande on stage: Author, Speaker, Systems Builder. People, Systems, Growth." className="ge-host-img" loading="lazy" />
        <div className="ge-head" style={{ gap: 16 }}>
          <p className="ge-eyebrow">{c.t("hostEyebrow")}</p>
          <h2 className="ge-h2">{c.t("hostTitle")}</h2>
          <p className="ge-lead">
            <Rich text={c.t("hostBody")} />
          </p>
          <div className="ge-tags">
            {c.l("hostTags").map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
        </div>
      </section>

      <section id="install" className="ge-dark" style={{ scrollMarginTop: 60 }}>
        <div className="ge-wrap" style={{ gap: 40, paddingTop: 80, paddingBottom: 80 }}>
          <div className="ge-head" style={{ gap: 12 }}>
            <p className="ge-eyebrow is-muted">{c.t("insEyebrow")}</p>
            <h2 className="ge-h2" style={{ fontSize: 40 }}>
              <Rich text={c.t("insTitle")} />
            </h2>
            <p className="ge-lead">{c.t("insLead")}</p>
            <a href="#apply" className="ge-pillbtn ge-start" style={{ marginTop: 6 }}>
              {c.t("insButton")}
            </a>
          </div>

          <div className="ge-form">
            <h3>{c.t("installedTitle")}</h3>
            <div className="ge-row" style={{ gap: 16 }}>
              {c.i("installed").map((p) => (
                <div key={p.title} className="ge-box" style={{ flexBasis: 220 }}>
                  <b>{p.title}</b>
                  <span>{p.text}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="ge-row" style={{ gap: 40 }}>
            <div className="ge-col">
              <h3>{c.t("walkTitle")}</h3>
              <ul className="ge-list">
                {c.l("walk").map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </div>
            <div className="ge-col">
              <h3>{c.t("notTitle")}</h3>
              <p className="ge-dim" style={{ fontSize: 15, lineHeight: 1.55 }}>
                {c.t("notText")}
              </p>
            </div>
          </div>

          <div className="ge-row" style={{ gap: 40 }}>
            <div className="ge-col">
              <h3>{c.t("forTitle")}</h3>
              <ul className="ge-list">
                {c.l("forList").map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
              <p className="ge-faint">
                <b>Not a fit:</b> {c.t("notFit")}
              </p>
            </div>
            <div className="ge-col">
              <h3>{c.t("stepsTitle")}</h3>
              <ol className="ge-list" style={{ paddingLeft: 22 }}>
                {c.i("steps").map((s) => (
                  <li key={s.title}>
                    <b>{s.title}</b> {s.text}
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <div className="ge-box" style={{ gap: 8, padding: 24, maxWidth: 760 }}>
            <h3>{c.t("foundTitle")}</h3>
            <p className="ge-dim" style={{ fontSize: 15, lineHeight: 1.6 }}>
              {c.t("foundText")}
            </p>
            <p className="ge-price">
              {c.t("price")} {c.t("was") && <s>{c.t("was")}</s>} <small>· {c.t("spots")}</small>
            </p>
            <p className="ge-faint" style={{ fontSize: 13 }}>
              {c.t("payNote")}
            </p>
          </div>

          <div className="ge-row" style={{ gap: 40, alignItems: "flex-start" }}>
            <div className="ge-col" style={{ flexBasis: 360, gap: 16 }}>
              <h3>{c.t("insFaqTitle")}</h3>
              {c.i("insFaq").map((f) => (
                <div key={f.q} className="ge-qa">
                  <b>{f.q}</b>
                  <span>{f.a}</span>
                </div>
              ))}
            </div>
            <div id="apply" className="ge-apply" style={{ scrollMarginTop: 80 }}>
              <ApplyForm t={{ title: c.t("applyTitle"), consent: c.t("applyConsent"), button: c.t("applyButton"), doneTitle: c.t("applyDoneTitle"), doneText: c.t("applyDoneText") }} />
            </div>
          </div>
        </div>
      </section>

      <section className="ge-wrap ge-narrow" style={{ maxWidth: 860, gap: 20 }}>
        <h2 className="ge-h2" style={{ fontSize: 34 }}>
          {c.t("faqTitle")}
        </h2>
        {c.i("faq").map((f, i) => (
          <div key={f.q} className="ge-faq">
            <b>{f.q}</b>
            <span>
              {f.a}
              {i === 0 && (
                <>
                  {" "}
                  <a href="#install">See the Install →</a>
                </>
              )}
            </span>
          </div>
        ))}
      </section>

      <section className="ge-final">
        <div className="ge-wrap">
          <h2>{c.t("finalTitle")}</h2>
          <div className="ge-chips">
            <Link href="/leak-audit" className="ge-btn">
              {c.t("finalButton1")}
            </Link>
            <Link href="/scorecard" className="ge-btn is-line">
              {c.t("finalButton2")}
            </Link>
          </div>
          <span className="ge-small" style={{ fontSize: 14 }}>
            {c.t("finalNote")}
          </span>
        </div>
      </section>
    </div>
  );
}
