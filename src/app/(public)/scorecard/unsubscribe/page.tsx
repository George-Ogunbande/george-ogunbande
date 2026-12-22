import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { unsubscribeScorecard } from "../progress-actions";
import "../../engine.css";

export const metadata: Metadata = { title: "Scorecard reminders", robots: { index: false } };

// Linked from every scorecard reminder. A button (not the page load) unsubscribes, so link scanners can't.
type Params = Promise<{ t?: string; done?: string }>;

export default function Unsubscribe({ searchParams }: { searchParams: Params }) {
  return (
    <Suspense>
      <Inner searchParams={searchParams} />
    </Suspense>
  );
}

async function Inner({ searchParams }: { searchParams: Params }) {
  const { t = "", done } = await searchParams;
  async function stop() {
    "use server";
    const { redirect } = await import("next/navigation");
    const ok = await unsubscribeScorecard(t);
    redirect(`/scorecard/unsubscribe?done=${ok ? "1" : "0"}`);
  }
  return (
    <div className="ge is-white">
      <section className="ge-wrap ge-narrow ge-sc">
        <div className="ge-form" style={{ gap: 18 }}>
          <p className="ge-eyebrow">Client Engine Scorecard</p>
          {done === "1" ? (
            <>
              <h1>You won’t get any more reminders.</h1>
              <p className="ge-lead">Your saved answers are still there if you want to finish later.</p>
            </>
          ) : done === "0" ? (
            <>
              <h1>That link didn’t work.</h1>
              <p className="ge-lead">
                Email <a href="mailto:george@georgeogunbande.com">george@georgeogunbande.com</a> and we’ll stop the reminders for you.
              </p>
            </>
          ) : (
            <form action={stop} className="ge-form" style={{ gap: 18 }}>
              <h1>Stop scorecard reminders?</h1>
              <p className="ge-lead">We’ll stop the reminder emails for this assessment.</p>
              <button type="submit" className="ge-btn">
                Unsubscribe from reminders
              </button>
            </form>
          )}
          <Link href="/scorecard" className="ge-back">
            Back to the scorecard
          </Link>
        </div>
      </section>
    </div>
  );
}
