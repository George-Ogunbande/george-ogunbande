import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircle, ReceiptText } from "lucide-react";
import { pageContent } from "@/lib/site-content/server";
import { slugify } from "@/lib/format";
import { HelpCentre, type HelpTopic } from "./HelpCentre";

export async function generateMetadata(): Promise<Metadata> {
  const c = await pageContent("help");
  return { title: c.t("metaTitle"), description: c.t("metaDescription"), alternates: { canonical: "/help" } };
}

// Help topics and answers from Admin > Website pages > Help and FAQs.
export default async function HelpPage() {
  const c = await pageContent("help");
  const faqs = c.i("faqs");
  const topics: HelpTopic[] = c
    .i("topics")
    .map((t) => ({
      id: slugify(t.title) || "topic",
      title: t.title,
      blurb: t.blurb,
      faqs: faqs.filter((f) => f.topic.trim().toLowerCase() === t.title.trim().toLowerCase() && f.q).map((f) => ({ q: f.q, a: f.a })),
    }))
    .filter((t) => t.faqs.length);
  // FAQ structured data so search engines can show answers directly.
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: topics.flatMap((t) => t.faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } }))),
  };
  return (
    <div className="et-mkt">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c") }} />
      <HelpCentre topics={topics} title={c.t("title")} lead={c.t("lead")} />

      <section className="et-mkt-links is-2">
        <Link href="/contact" className="et-card et-card-pad et-mkt-help-card">
          <MessageCircle size={20} />
          <div>
            <b>{c.t("stillTitle")}</b>
            <small>{c.t("stillText")}</small>
          </div>
        </Link>
        <Link href="/refund-policy" className="et-card et-card-pad et-mkt-help-card">
          <ReceiptText size={20} />
          <div>
            <b>{c.t("refundTitle")}</b>
            <small>{c.t("refundText")}</small>
          </div>
        </Link>
      </section>
    </div>
  );
}
