import Link from "next/link";
import type { ReactNode } from "react";
import { pageContent } from "@/lib/site-content/server";
import "../engine.css";
import "./funnel.css";

// Shared blocks for the Client Engine funnel pages (design review files 01-06, 22 Dec 2026).
// Headings take "Plain *accent*": the starred part shows in orange.

export function Accent({ text }: { text: string }) {
  const parts = text.split("*");
  return <>{parts.map((p, i) => (i % 2 ? <em key={i}>{p}</em> : <span key={i}>{p}</span>))}</>;
}

export function Tag({ children }: { children: ReactNode }) {
  return <p className="gr-eyebrow">{children}</p>;
}

export function Cta({ href, children, light }: { href: string; children: ReactNode; light?: boolean }) {
  return href.startsWith("#") ? (
    <a href={href} className={`gr-btn${light ? " is-light" : ""}`}>{children}</a>
  ) : (
    <Link href={href} className={`gr-btn${light ? " is-light" : ""}`}>{children}</Link>
  );
}

// Plays the scorecard video when Admin > Website pages > Client Engine has a link; otherwise George's portrait.
function embed(url: string) {
  const yt = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{6,20})/);
  if (yt) return { frame: true, src: `https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0` };
  const vm = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vm) return { frame: true, src: `https://player.vimeo.com/video/${vm[1]}` };
  if (/^https:\/\/\S+$/.test(url)) return { frame: false, src: url };
  return null;
}
const VIDEO_LABEL = "George Ogunbande introduces the Client Engine Scorecard, 2 minutes 52 seconds";

export async function Film() {
  const v = embed((await pageContent("clientEngine")).t("videoUrl").trim());
  return (
    <figure className="gf-film">
      {v?.frame ? (
        <iframe src={v.src} title={VIDEO_LABEL} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" loading="lazy" />
      ) : v ? (
        <video src={v.src} controls playsInline preload="metadata" poster="/author/george-portrait.jpg" aria-label={VIDEO_LABEL} />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element
        <img src="/author/george-portrait.jpg" alt="George Ogunbande" />
      )}
    </figure>
  );
}

export function Portrait() {
  return (
    <figure className="gf-portrait" aria-label="George Ogunbande">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/author/george-office.webp" alt="George Ogunbande at his desk" />
      <figcaption>
        <small>THE CLIENT ENGINE</small>
        George
        <br />
        Ogunbande
        <span>Author · Speaker · Systems Builder</span>
      </figcaption>
    </figure>
  );
}

export function Hero({ tag, title, intro, media, actions, tone }: { tag: string; title: string; intro: ReactNode; media: ReactNode; actions: ReactNode; tone?: string }) {
  return (
    <section className={`gf-hero${tone ? ` ${tone}` : ""}`}>
      <div className="gr-wrap gf-hero-grid">
        <div className="gf-copy">
          <Tag>{tag}</Tag>
          <h1>
            <Accent text={title} />
          </h1>
          {intro}
        </div>
        <div className="gf-media">{media}</div>
        <div className="gf-actions">{actions}</div>
      </div>
    </section>
  );
}

export type TrioItem = { b: string; h: string; p: ReactNode };
export function Trio({ tag, title, items, children, tone }: { tag: string; title: string; items: TrioItem[]; children?: ReactNode; tone?: string }) {
  return (
    <section className={`gr-sec${tone ? ` ${tone}` : ""}`}>
      <div className="gr-wrap">
        <Tag>{tag}</Tag>
        <h2>
          <Accent text={title} />
        </h2>
        <div className="gf-trio">
          {items.map((it) => (
            <article key={it.b}>
              <b>{it.b}</b>
              <h3>{it.h}</h3>
              <p>{it.p}</p>
            </article>
          ))}
        </div>
        {children ? <div className="gf-after">{children}</div> : null}
      </div>
    </section>
  );
}

export function Bio() {
  return (
    <section className="gr-sec gr-paper">
      <div className="gr-wrap gf-bio">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/author/george-portrait.jpg" loading="lazy" alt="George Ogunbande" />
        <div>
          <Tag>Meet your host</Tag>
          <h2>
            <Accent text="I’m George *Ogunbande.*" />
          </h2>
          <p>
            I’m the author of <i>Small Money Big Brand</i> and founder of FlatPurse. I built the Client Engine around a question I want every business owner to be able to answer.
          </p>
          <p>When someone asks about working with you on your busiest day, what happens next?</p>
        </div>
      </div>
    </section>
  );
}

export function Band({ title, text, href, button }: { title: string; text: string; href: string; button: string }) {
  return (
    <section className="gr-sec gr-dark gf-band">
      <div className="gr-wrap">
        <h2>
          <Accent text={title} />
        </h2>
        <p>{text}</p>
        <Cta href={href} light>
          {button}
        </Cta>
      </div>
    </section>
  );
}

export function Faq({ items }: { items: [string, ReactNode][] }) {
  return (
    <section className="gr-sec">
      <div className="gr-wrap">
        <div className="gr-faq">
          <div>
            <h2>
              <Accent text="Questions *you might have.*" />
            </h2>
          </div>
          <div>
            {items.map(([q, a]) => (
              <details key={q}>
                <summary>{q}</summary>
                <p>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
