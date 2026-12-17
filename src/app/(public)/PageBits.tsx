import Link from "next/link";
import { ArrowUpRight, Check, Compass, Layers, Plus, Users } from "lucide-react";
import { JsonLd, faqPage } from "@/lib/seo";
import { mail } from "./content";
import { Rich } from "@/components/Rich";
import { pageContent } from "@/lib/site-content/server";
import { toLines, type Item } from "@/lib/site-content/fields";

// Pieces shared by the home page and the inner pages (about, consulting, speaking, books).

// Numbered question cards. The first one starts open.
export function FaqList({ items }: { items: string[][] }) {
  return (
    <div className="gx-faq-list">
      {items.map(([q, a], i) => (
        <details key={q} open={i === 0}>
          <summary>
            <span className="gx-faq-num">{String(i + 1).padStart(2, "0")}</span>
            <span className="gx-faq-q">{q}</span>
            <span className="gx-faq-icon" aria-hidden="true">
              <Plus size={16} />
            </span>
          </summary>
          <p>{a}</p>
        </details>
      ))}
    </div>
  );
}

// FAQ section: sticky intro and help card on the left, the questions on the right.
export async function FaqSection({ items: list, intro, id = "faq" }: { items: string[][] | Item[]; intro: string; id?: string }) {
  const c = await pageContent("shared");
  const items = list.map((x) => (Array.isArray(x) ? x : [x.q ?? "", x.a ?? ""])).filter(([q]) => q);
  return (
    <section className="gx-sec gx-faq" id={id}>
      <JsonLd data={faqPage(items)} />
      <div className="gx-faq-side">
        <p className="gx-eyebrow">{c.t("faqEyebrow")}</p>
        <h2>
          <Rich text={c.t("faqTitle")} />
        </h2>
        <p className="gx-faq-intro">{intro}</p>
        <div className="gx-faq-help">
          <b>{c.t("faqHelpTitle")}</b>
          <p>{c.t("faqHelpText")}</p>
          <div className="gx-faq-help-actions">
            <a href={mail("A question from the website")} className="gx-btn gx-btn-gold">
              {c.t("faqHelpButton")} <ArrowUpRight size={15} />
            </a>
            <Link href="/book" className="gx-faq-help-link">
              {c.t("faqHelpLink")}
            </Link>
          </div>
        </div>
      </div>
      <FaqList items={items} />
    </section>
  );
}

// The gold closing card with the Think. Solve. Act. stamp.
type CtaLink = { label: string; href: string };
export async function ClosingCta({ content, primary, secondary }: { content?: { eyebrow: string; title: string; text: string }; primary?: CtaLink; secondary?: CtaLink | null } = {}) {
  const c = await pageContent("shared");
  return (
    <section className="gx-cta-wrap">
      <div className="gx-cta-card">
        <span className="gx-cta-stamp" aria-hidden="true">
          Think.
          <br />
          Solve.
          <br />
          Act.
        </span>
        <p className="gx-eyebrow">{content?.eyebrow ?? c.t("ctaEyebrow")}</p>
        <h2>
          <Rich text={content?.title ?? c.t("ctaTitle")} />
        </h2>
        <p>{content?.text ?? c.t("ctaText")}</p>
        <div className="gx-cta-actions">
          <Link href={primary?.href ?? "/book"} className="gx-btn gx-btn-navy">
            {primary?.label ?? c.t("ctaButton")} <ArrowUpRight size={15} />
          </Link>
          {secondary === null ? null : secondary ? (
            <Link href={secondary.href} className="gx-btn gx-cta-ghost">
              {secondary.label}
            </Link>
          ) : (
            <a href={mail("Working with George")} className="gx-btn gx-cta-ghost">
              {c.t("ctaButton2")}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

// Inner-page hero: a navy rounded card with the copy on the left and a photo or panel on the right.
export function PageHero({
  eyebrow,
  title,
  lead,
  actions,
  aside,
}: {
  eyebrow: string;
  title: React.ReactNode;
  lead: React.ReactNode;
  actions: React.ReactNode;
  aside: React.ReactNode;
}) {
  return (
    <section className="gx-ab-hero">
      <div className="gx-ab-hero-card">
        <div className="gx-ab-hero-copy">
          <p className="gx-eyebrow is-light">{eyebrow}</p>
          <h1>{title}</h1>
          <p className="gx-ab-lead">{lead}</p>
          <div className="gx-ab-actions">{actions}</div>
        </div>
        {aside}
      </div>
    </section>
  );
}

// The three consulting services as solid cards in a sand panel.
export async function ConsultingCards() {
  const services = (await pageContent("shared")).i("services");
  return (
    <div className="gx-cs">
      {services.map((c, i) => {
        const Icon = [Compass, Users, Layers][i % 3];
        return (
          <div key={i} className="gx-cs-card">
            <div className="gx-cs-top">
              <span className="gx-cs-icon" aria-hidden="true">
                <Icon size={20} />
              </span>
              <span className="gx-cs-tag">
                {String(i + 1).padStart(2, "0")} / {c.tag}
              </span>
            </div>
            <h3>{c.title}</h3>
            <p>{c.text}</p>
            <ul>
              {toLines(c.points).map((pt) => (
                <li key={pt}>
                  <Check size={15} aria-hidden="true" />
                  {pt}
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </div>
  );
}

// Four numbered steps on a navy band with a dotted timeline.
export function StepsBand({ eyebrow, title, aside, steps }: { eyebrow: string; title: React.ReactNode; aside: string; steps: Item[] }) {
  return (
    <section className="gx-ab-approach">
      <div className="gx-ab-approach-card">
        <div className="gx-head">
          <div>
            <p className="gx-eyebrow is-light">{eyebrow}</p>
            <h2>{title}</h2>
          </div>
          <p className="gx-aside">{aside}</p>
        </div>
        <ol className="gx-ab-steps">
          {steps.map((s, i) => (
            <li key={i}>
              <span className="gx-ab-step-dot" aria-hidden="true" />
              <div className="gx-ab-step-card">
                <b>{String(i + 1).padStart(2, "0")}</b>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

// Plain cards with an icon, title and text (the about page's work cards, without a link).
export function IconCards({ items, icons }: { items: Item[]; icons: React.ComponentType<{ size?: number }>[] }) {
  return (
    <div className="gx-ab-work-grid">
      {items.map(({ title, text }, i) => {
        const Icon = icons[i % icons.length];
        return (
        <div key={i} className="gx-ab-work-card is-static">
          <span className="gx-ab-work-icon" aria-hidden="true">
            <Icon size={20} />
          </span>
          <h3>{title}</h3>
          <p>{text}</p>
        </div>
        );
      })}
    </div>
  );
}
