"use client";
import { Fragment, useEffect, useRef, useState } from "react";

// Paragraphs whose words fill from grey to dark as they move up the screen. Each word is either fully grey or fully
// dark (solid colours, no fades). With reduced motion on, everything shows dark straight away.
export function ScrollFillText({ paragraphs }: { paragraphs: string[] }) {
  const wrap = useRef<HTMLDivElement>(null);
  const total = paragraphs.reduce((n, p) => n + p.split(" ").length, 0);
  const [filled, setFilled] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = wrap.current;
      if (!el) return;
      if (reduced) return setFilled(total);
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      // Starts filling when the text's top reaches 85% down the screen, done when its bottom reaches 45%.
      const start = vh * 0.85;
      const end = vh * 0.45;
      const progress = (start - r.top) / (start - end + r.height);
      setFilled(Math.round(Math.min(1, Math.max(0, progress)) * total));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    frame = requestAnimationFrame(update);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [total]);

  let i = 0;
  return (
    <div className="gx-story-text" ref={wrap}>
      {paragraphs.map((p) => (
        <p key={p} aria-label={p}>
          {p.split(" ").map((w, k) => {
            const on = i++ < filled;
            return (
              // The space sits between the spans, not inside them, so extracted page text keeps its word breaks.
              <Fragment key={k}>
                <span aria-hidden="true" className={on ? "is-on" : undefined}>
                  {w}
                </span>{" "}
              </Fragment>
            );
          })}
        </p>
      ))}
    </div>
  );
}
