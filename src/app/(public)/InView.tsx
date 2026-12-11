"use client";
import { useEffect, useRef, useState } from "react";

function useInView<T extends Element>() {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setInView(true);
          io.disconnect();
        }
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return [ref, inView] as const;
}

// Adds "is-in" once the block scrolls into view, so CSS can play its entrance animation once.
export function InView({ className, children }: { className: string; children: React.ReactNode }) {
  const [ref, inView] = useInView<HTMLDivElement>();
  return (
    <div ref={ref} className={`${className}${inView ? " is-in" : ""}`}>
      {children}
    </div>
  );
}

// Counts from 0 up to `to` when it comes into view. Shows the final number straight away with reduced motion.
export function CountUp({ to, duration = 1200 }: { to: number; duration?: number }) {
  const [ref, inView] = useInView<HTMLElement>();
  // Starts on the final number so the server HTML (what search engines and no-JS readers see) is correct; the
  // count from zero only runs once the number scrolls into view.
  const [n, setN] = useState(to);
  useEffect(() => {
    if (!inView) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = reduced ? 1 : Math.min(1, (now - start) / duration);
      setN(Math.round((1 - Math.pow(1 - t, 3)) * to));
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, to, duration]);
  return (
    <b ref={ref} aria-label={String(to)}>
      <span aria-hidden="true">{n}</span>
    </b>
  );
}
