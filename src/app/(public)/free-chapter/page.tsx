import type { Metadata } from "next";
import { BookOpen, ListChecks } from "lucide-react";
import { FreeChapterForm } from "../FreeChapterForm";

export const metadata: Metadata = {
  title: "Free chapter: Small Money Big Brand",
  description:
    "Read the first chapter of Small Money Big Brand by George Ogunbande, free, with a growth checklist to put it to work in your business.",
  alternates: { canonical: "/free-chapter" },
};

export default function FreeChapterPage() {
  return (
    <div className="gx-home">
    <section className="gx-band is-navy">
      <div className="gx-sec gx-chapter">
        <div className="gx-chapter-art">
          <div className="gx-chapter-cover">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/author/cover-smbb.jpg" alt="Small Money Big Brand by George Ogunbande" />
          </div>
          <ul className="gx-chapter-tags">
            <li>Chapter one</li>
            <li>Growth checklist</li>
            <li>Free</li>
          </ul>
        </div>
        <div className="gx-chapter-copy">
          <p className="gx-eyebrow is-light">Free chapter</p>
          <h1>
            Read chapter one of
            <br />
            <em>Small Money Big Brand.</em>
          </h1>
          <p className="gx-lead">
            Leave your email and the first chapter is yours, with a short checklist to help you put it to work in your business.
          </p>
          <ul className="gx-chapter-list">
            <li><span><BookOpen size={16} /></span><div><b>Chapter one</b>The opening chapter of the book, free to read today.</div></li>
            <li><span><ListChecks size={16} /></span><div><b>The growth checklist</b>A short list to help you act on what you read.</div></li>
          </ul>
          <FreeChapterForm />
        </div>
      </div>
    </section>
    </div>
  );
}
