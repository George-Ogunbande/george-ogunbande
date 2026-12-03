"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";

export type BookTab = {
  tab: string;
  eyebrow: string;
  title: string;
  lead: string;
  body: string;
  cover: string;
  coverAlt: string;
  // A full photo (fills the panel) rather than a bare cover (centred with a shadow).
  photo?: boolean;
  primary: { label: string; href: string; external?: boolean };
  links: { label: string; href: string; external?: boolean }[];
};

// The books section: copy on the left, the selected book's cover on the right, numbered tabs along the bottom.
export function BookTabs({ books }: { books: BookTab[] }) {
  const [active, setActive] = useState(0);
  const b = books[active];

  return (
    <div className="gx-bt">
      <div className="gx-bt-copy">
        <div className="gx-bt-text" key={active}>
          <p className="gx-bt-eyebrow">{b.eyebrow}</p>
          <h2>{b.title}</h2>
          <p className="gx-bt-lead">{b.lead}</p>
          <SplitButton {...b.primary} />
        </div>
        <div className="gx-bt-tabs" role="tablist" aria-label="Books">
          {books.map((bk, i) => (
            <button
              key={bk.tab}
              type="button"
              role="tab"
              aria-selected={i === active}
              className={i === active ? "is-active" : undefined}
              onClick={() => setActive(i)}
            >
              {i + 1} - {bk.tab},
            </button>
          ))}
        </div>
      </div>
      <div className={`gx-bt-art${b.photo ? " is-photo" : ""}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={b.cover} src={b.cover} alt={b.coverAlt} loading="lazy" />
      </div>
    </div>
  );
}

// Dark pill with the arrow in its own circle beside it.
function SplitButton({ label, href, external }: { label: string; href: string; external?: boolean }) {
  const Icon = external ? ArrowUpRight : ArrowRight;
  const inner = (
    <>
      <span className="gx-split-label">{label}</span>
      <span className="gx-split-icon" aria-hidden="true">
        <Icon size={16} />
      </span>
    </>
  );
  if (external)
    return (
      <a href={href} className="gx-splitbtn" target="_blank" rel="noopener noreferrer">
        {inner}
      </a>
    );
  return (
    <Link href={href} className="gx-splitbtn">
      {inner}
    </Link>
  );
}
