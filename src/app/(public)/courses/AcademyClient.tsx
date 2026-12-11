"use client";
import { useActionState, useEffect, useState, useSyncExternalStore, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useFormStatus } from "react-dom";
import { ArrowRight, CheckCircle2 } from "lucide-react";
import { money, type Prices } from "@/lib/academy/catalog";
import { track } from "@/lib/academy/track";
import { sendForFeedback, setLessonDone, type FeedbackState } from "./actions";

// All-Access price card with a monthly / yearly switch. Posts to the Stripe checkout route.
export function AllAccessCard({ best = true, prices: PRICES }: { best?: boolean; prices: Prices }) {
  const [interval, setInterval] = useState<"month" | "year">("month");
  return (
    <div className={`ga-price${best ? " is-best" : ""}`}>
      {best && <span className="ga-price-flag">BEST VALUE</span>}
      <h3>All-Access</h3>
      <div className="ga-switch" role="group" aria-label="Billing">
        <button type="button" className={interval === "month" ? "is-on" : ""} aria-pressed={interval === "month"} onClick={() => setInterval("month")}>
          Monthly
        </button>
        <button type="button" className={interval === "year" ? "is-on" : ""} aria-pressed={interval === "year"} onClick={() => setInterval("year")}>
          Yearly
        </button>
      </div>
      <div className="ga-price-amt">
        {interval === "month" ? money(PRICES.allAccessMonth) : money(PRICES.allAccessYear)}
        <small>/{interval}</small>
      </div>
      <p className="ga-small" style={{ margin: 0 }}>
        {interval === "month" ? `or ${money(PRICES.allAccessYear)}/year (2 months free)` : "2 months free"}
      </p>
      <ul>
        <li>Pro for every course</li>
        <li>New courses as they open</li>
        <li>Cancel anytime</li>
      </ul>
      <form action="/api/academy/checkout" method="post">
        <input type="hidden" name="plan" value="all_access" />
        <input type="hidden" name="interval" value={interval} />
        <button type="submit" className="ga-btn is-wide">
          Get All-Access
        </button>
      </form>
    </div>
  );
}

// Fires the Meta Pixel Purchase event once, after Stripe sends the buyer back with ?paid=, then tidies the URL.
export function PurchaseTracker({ plan, value }: { plan: string; value: number }) {
  const router = useRouter();
  useEffect(() => {
    const key = `gx_paid_${new URLSearchParams(window.location.search).get("session_id") ?? plan}`;
    if (!sessionStorage.getItem(key)) {
      sessionStorage.setItem(key, "1");
      track("Purchase", { value: value / 100, currency: "CAD", content_name: plan });
    }
    router.replace(window.location.pathname, { scroll: false });
  }, [plan, value, router]);
  return null;
}

// After sign-up from a "Go Pro" button (?buy=pro), sends the learner straight on to checkout.
export function ResumeCheckout({ plan, course, interval }: { plan: string; course?: string; interval?: string }) {
  useEffect(() => {
    const form = document.getElementById("ga-resume") as HTMLFormElement | null;
    form?.requestSubmit();
  }, []);
  return (
    <form id="ga-resume" action="/api/academy/checkout" method="post" hidden>
      <input type="hidden" name="plan" value={plan} />
      {course && <input type="hidden" name="course" value={course} />}
      {interval && <input type="hidden" name="interval" value={interval} />}
    </form>
  );
}

// "Mark done & next lesson". Saves progress, then moves on (or to the course page after the last lesson).
export function MarkDone({ course, lesson, done, next }: { course: string; lesson: number; done: boolean; next: string }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const go = () =>
    start(async () => {
      setError(null);
      const res = await setLessonDone(course, lesson, true);
      if (res.error) return setError(res.error);
      router.push(next);
      router.refresh();
    });
  return (
    <div className="ga-row">
      {error && (
        <span className="ga-small" role="alert">
          {error}
        </span>
      )}
      {done && (
        <button
          type="button"
          className="ga-link"
          disabled={pending}
          onClick={() =>
            start(async () => {
              await setLessonDone(course, lesson, false);
              router.refresh();
            })
          }
        >
          Mark as not done
        </button>
      )}
      <button type="button" className="ga-btn" onClick={go} disabled={pending}>
        {pending ? "Saving…" : done ? "Next lesson" : "Mark done & next lesson"} <ArrowRight size={16} />
      </button>
    </div>
  );
}

// The "Do it now" tick box. Remembered on this device so it stays ticked when they come back.
export function TaskCheck({ id, label }: { id: string; label: string }) {
  const stored = useSyncExternalStore(
    () => () => {},
    () => localStorage.getItem(`gx_task_${id}`) === "1",
    () => false,
  );
  const [picked, setOn] = useState<boolean | null>(null);
  const on = picked ?? stored;
  return (
    <label className="ga-check">
      <input
        type="checkbox"
        checked={on}
        onChange={(e) => {
          setOn(e.target.checked);
          localStorage.setItem(`gx_task_${id}`, e.target.checked ? "1" : "0");
        }}
      />
      {label}
    </label>
  );
}

// Lesson 1 of "Maybe Later": cold leads x average sale = money sitting in the inbox.
export function ColdLeadCalc() {
  const [leads, setLeads] = useState("");
  const [sale, setSale] = useState("");
  const n = Number(leads) * Number(sale);
  return (
    <div className="ga-calc">
      <b>Your cold-lead number</b>
      <div className="ga-calc-row">
        <input inputMode="numeric" aria-label="Cold leads" placeholder="Cold leads" value={leads} onChange={(e) => setLeads(e.target.value.replace(/[^\d]/g, "").slice(0, 5))} />
        <span aria-hidden="true">×</span>
        <input inputMode="decimal" aria-label="Average sale in dollars" placeholder="Average sale $" value={sale} onChange={(e) => setSale(e.target.value.replace(/[^\d.]/g, "").slice(0, 8))} />
        <span aria-hidden="true">=</span>
        <output aria-live="polite">{n > 0 ? `$${Math.round(n).toLocaleString("en-CA")}` : "$0"}</output>
      </div>
    </div>
  );
}

// Pro: send work (a script, a message) to George for feedback.
export function FeedbackForm({ course, lesson }: { course: string; lesson: number }) {
  const [state, action] = useActionState<FeedbackState, FormData>(sendForFeedback, null);
  if (state?.ok)
    return (
      <p className="gx-wait-done" role="status">
        <CheckCircle2 size={18} aria-hidden="true" /> Sent. George will reply by email.
      </p>
    );
  return (
    <form action={action} className="ga-feedback">
      <b>Get feedback from George</b>
      <p className="ga-small" style={{ margin: 0 }}>
        Paste your script or messages. George replies by email.
      </p>
      <input type="hidden" name="course" value={course} />
      <input type="hidden" name="lesson" value={lesson} />
      <label className="gx-sr" htmlFor="ga-fb">
        Your work
      </label>
      <textarea id="ga-fb" name="body" required minLength={10} maxLength={8000} placeholder="Paste your work here" />
      {state?.error && <p className="gx-form-err">{state.error}</p>}
      <FeedbackSubmit />
    </form>
  );
}

function FeedbackSubmit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="ga-btn" disabled={pending} style={{ justifySelf: "start" }}>
      {pending ? "Sending…" : "Send for feedback"}
    </button>
  );
}

// Phones: the lesson list becomes a dropdown at the top of the player.
export function LessonPicker({ options, current }: { options: { href: string; label: string }[]; current: string }) {
  const router = useRouter();
  return (
    <div className="ga-side-pick">
      <label className="gx-sr" htmlFor="ga-pick">
        Choose a lesson
      </label>
      <select id="ga-pick" value={current} onChange={(e) => router.push(e.target.value)}>
        {options.map((o) => (
          <option key={o.href} value={o.href}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

// "Nobody Gets What I Do", lesson 4: I help [who] get [result] without [pain].
export function OneLiner() {
  const [who, setWho] = useState("");
  const [result, setResult] = useState("");
  const [pain, setPain] = useState("");
  const line = `I help ${who.trim() || "[who]"} ${result.trim() || "[get what result]"}${pain.trim() ? ` without ${pain.trim()}` : " without [the pain]"}.`;
  return (
    <div className="ga-calc">
      <b>Your one sentence</b>
      <div className="ga-calc-row">
        <input aria-label="Who you help" placeholder="Who, e.g. busy mums" value={who} onChange={(e) => setWho(e.target.value.slice(0, 80))} style={{ width: 200 }} />
        <input aria-label="The result they get" placeholder="Result, e.g. get salon-fresh hair" value={result} onChange={(e) => setResult(e.target.value.slice(0, 100))} style={{ width: 240 }} />
        <input aria-label="The pain they avoid" placeholder="Without, e.g. a two-hour wait" value={pain} onChange={(e) => setPain(e.target.value.slice(0, 100))} style={{ width: 220 }} />
      </div>
      <output aria-live="polite" style={{ fontSize: 20, lineHeight: 1.4 }}>
        {line}
      </output>
    </div>
  );
}
