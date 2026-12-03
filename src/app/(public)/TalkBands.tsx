"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

// Stacked colour bands, one per talk. The open band (hover, focus or tap) grows to show who it is for, what it
// covers and a large arrow to book it.
export function TalkBands({ talks }: { talks: string[][] }) {
  const [open, setOpen] = useState(0);
  return (
    <div className="gx-tb">
      {talks.map(([title, who, text], i) => {
        const on = i === open;
        return (
          <div
            key={title}
            className={`gx-tb-band is-c${i + 1}${on ? " is-open" : ""}`}
            onMouseEnter={() => setOpen(i)}
          >
            <button type="button" className="gx-tb-head" aria-expanded={on} onClick={() => setOpen(i)} onFocus={() => setOpen(i)}>
              <span className="gx-tb-num">0{i + 1}</span>
              <ArrowRight className="gx-tb-mini" size={30} strokeWidth={1.6} aria-hidden="true" />
              <span className="gx-tb-title">{title}</span>
            </button>
            <div className="gx-tb-more">
              <div className="gx-tb-inner">
                <div className="gx-tb-copy">
                  <small>{who}</small>
                  <p>{text}</p>
                </div>
                <Link href="/contact" className="gx-tb-go" aria-label={`Book George for ${title}`} tabIndex={on ? 0 : -1}>
                  <ArrowRight size={64} strokeWidth={1.5} />
                </Link>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
