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
  // "$3,000 CAD" shows as a big amount with a small currency after it.
  const price = c.t("price").trim();
  const sp = price.lastIndexOf(" ");
  const priceAmount = sp === -1 ? price : price.slice(0, sp);
  const priceUnit = sp === -1 ? "" : price.slice(sp + 1);
  // The last part of the note ("Explore the six-week Accelerator") links down to the Accelerator section.
  const note = c.t("heroNote");
  const cut = note.lastIndexOf(" · ");
  const noteHead = cut === -1 ? note : note.slice(0, cut + 3);
  const noteLink = cut === -1 ? "" : note.slice(cut + 3);
  return (
    <div className="ge ge-ce">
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

      <section className="gr-sec gr-problem">
        <div className="gr-wrap">
          <div className="gr-head">
            <div>
              <p className="gr-eyebrow">{c.t("leaksEyebrow")}</p>
              <h2>{c.t("leaksTitle")}</h2>
            </div>
            <p>{c.t("leaksText")}</p>
          </div>
          <div className="gr-problems">
            {c.i("leaks").map((l) => (
              <article key={l.title}>
                <h3>{l.title}</h3>
                <p>{l.text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="gr-sec gr-dark">
        <div className="gr-wrap">
          <div className="gr-method">
            <div className="gr-method-intro">
              <p className="gr-eyebrow">{c.t("howEyebrow")}</p>
              <h2>{c.t("howTitle")}</h2>
              <p>{c.t("howText")}</p>
              <Link href="/scorecard" className="gr-btn is-light">
                {c.t("howButton")}
              </Link>
            </div>
            <div className="gr-method-rows">
              {c.i("how").map((s) => (
                <div key={s.title}>
                  <span className="gr-method-no">{s.tag}</span>
                  <div>
                    <h3>{s.title}</h3>
                    <p>{s.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="gr-sec gr-paper">
        <div className="gr-wrap">
          <div className="gr-split">
            <div>
              <p className="gr-eyebrow">{c.t("costEyebrow")}</p>
              <h2>{c.t("costTitle")}</h2>
              <p>{c.t("costText")}</p>
            </div>
            <LostCalc t={{ lost: c.t("calcLost"), sale: c.t("calcSale"), result: c.t("calcResult"), note: c.t("calcNote") }} />
          </div>
        </div>
      </section>

      <section className="gr-sec">
        <div className="gr-wrap">
          <div className="gr-head">
            <div>
              <p className="gr-eyebrow">{c.t("nextEyebrow")}</p>
              <h2>{c.t("nextTitle")}</h2>
            </div>
            <p>{c.t("nextText")}</p>
          </div>
          <div className="gr-journey">
            {c.i("next").map((n, i) => (
              <article key={n.title}>
                <div className="gr-step-top">
                  <b>{n.tag}</b>
                </div>
                <h3>{n.title}</h3>
                <p>{n.text}</p>
                <Link href={n.href || "/scorecard"} className={`gr-btn${i === 0 ? "" : " is-outline"}`}>
                  {n.button}
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="accelerator" className="gr-sec gr-soft">
        <div className="gr-wrap">
          <div className="gr-program">
            <div>
              <p className="gr-eyebrow">{c.t("accEyebrow")}</p>
              <h2>{c.t("accTitle").replace(/\*/g, "").replace(/\n/g, " ")}</h2>
              <p>{c.t("accLead")}</p>
              <div className="gr-program-list">
                {c.i("phases").map((ph) => (
                  <div key={ph.tag}>
                    <b>{ph.tag}</b>
                    <span>{ph.text}</span>
                  </div>
                ))}
              </div>
            </div>
            <aside className="gr-offer">
              <p className="gr-eyebrow">{c.t("accCardEyebrow")}</p>
              <div className="gr-offer-money">
                {priceAmount} {priceUnit ? <small>{priceUnit}</small> : null}
              </div>
              <p>{c.t("accCardText")}</p>
              <ul className="gr-checklist">
                {c.l("accItems").map((it) => (
                  <li key={it}>{it}</li>
                ))}
              </ul>
              <Link href="/accelerator" className="gr-btn">
                {c.t("accButton")}
              </Link>
              <small>{c.t("accNote")}</small>
            </aside>
          </div>
        </div>
      </section>

      <section className="gr-sec">
        <div className="gr-wrap">
          <div className="gr-split gr-author">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/author/george-stage.webp" alt="George Ogunbande speaking on stage" className="gr-photo" loading="lazy" />
            <div>
              <p className="gr-eyebrow">{c.t("hostEyebrow")}</p>
              <h2>{c.t("hostTitle")}</h2>
              <Paras text={c.t("hostBody")} />
              <Link href="/about" className="gr-btn is-outline">
                {c.t("hostButton")}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="gr-sec gr-paper">
        <div className="gr-wrap">
          <div className="gr-faq">
            <div>
              <p className="gr-eyebrow">{c.t("faqEyebrow")}</p>
              <h2>{c.t("faqTitle")}</h2>
              <p>{c.t("faqText")}</p>
            </div>
            <div>
              {c.i("faq").map((f) => (
                <details key={f.q}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="gr-sec gr-dark">
        <div className="gr-wrap">
          <div className="gr-bottom">
            <div>
              <p className="gr-eyebrow">{c.t("finalEyebrow")}</p>
              <h2>{c.t("finalTitle")}</h2>
              <p>{c.t("finalText")}</p>
            </div>
            <Link href="/scorecard" className="gr-btn is-light">
              {c.t("finalButton1")}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
