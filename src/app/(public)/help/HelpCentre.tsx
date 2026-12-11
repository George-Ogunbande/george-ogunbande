"use client";
import { useState } from "react";
import { BookOpen, CreditCard, Download, GraduationCap, Presentation, Rocket, Search, ShieldCheck } from "lucide-react";
export type HelpTopic = { id: string; title: string; blurb: string; faqs: { q: string; a: string }[] };

const ICONS = [BookOpen, GraduationCap, CreditCard, Presentation, Rocket, Download, ShieldCheck];

// Search box, topic cards and the questions, filtered as you type.
export function HelpCentre({ topics, title, lead }: { topics: HelpTopic[]; title: string; lead: string }) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const shown = topics
    .map((t) => ({ ...t, faqs: q ? t.faqs.filter((f) => `${f.q} ${f.a}`.toLowerCase().includes(q)) : t.faqs }))
    .filter((t) => t.faqs.length);

  return (
    <>
      <section className="et-mkt-hero is-tight">
        <h1>{title}</h1>
        <p>{lead}</p>
        <label className="et-mkt-search">
          <Search size={18} />
          <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search for an answer, like “refund” or “workshop”" aria-label="Search help" />
        </label>
      </section>

      {!q && (
        <nav className="et-mkt-topics" aria-label="Help topics">
          {topics.map((t, i) => {
            const Icon = ICONS[i % ICONS.length];
            return (
              <a key={t.id} href={`#${t.id}`} className="et-card et-card-pad et-mkt-tile is-link">
                <span className="et-set-icon">
                  <Icon size={18} />
                </span>
                <h3>{t.title}</h3>
                <p>{t.blurb}</p>
              </a>
            );
          })}
        </nav>
      )}

      {shown.length ? (
        shown.map((t) => (
          <section key={t.id} id={t.id} className="et-mkt-faq">
            <h2>{t.title}</h2>
            <div className="et-card">
              {t.faqs.map((f) => (
                <details key={f.q} open={!!q}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </section>
        ))
      ) : (
        <p className="et-card et-card-pad et-muted" style={{ textAlign: "center" }}>
          Nothing matches “{query}”. Try another word, or contact us below.
        </p>
      )}
    </>
  );
}
