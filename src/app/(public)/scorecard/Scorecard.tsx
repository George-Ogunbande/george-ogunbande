"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { logFunnel, submitScorecard } from "../funnel-actions";
import { loadScorecard, saveScorecardProgress, startScorecard } from "./progress-actions";
import { readUtm, track } from "@/lib/academy/track";
import { QUESTION_COUNT, scoreAnswers, systemLabel, type Weakest } from "@/lib/scorecard";

type Question = { q: string; a: [string, string, string] };
export type ScorecardText = Record<
  | "eyebrow" | "title" | "lead" | "startButton" | "startNote" | "startExplain" | "footLead" | "footLink"
  | "coachEyebrow" | "coachTitle" | "coachLead" | "coachButton"
  | "gateEyebrow" | "gateTitle" | "gateText" | "consent" | "gateButton" | "gateNote"
  | "weakLabel" | "aheadLabel" | "fixLabel" | "ctaTitle" | "ctaText" | "ctaButton" | "ctaNote" | "retake"
  | "getHead" | "getBody" | "getFix" | "followHead" | "followBody" | "followFix" | "keepHead" | "keepBody" | "keepFix" | "aheadHead" | "aheadBody" | "aheadFix",
  string
> & { systems: string[]; businessTypes: string[] };

// Steps: 0 = registration (name, email, optional reminders), 1-12 = questions, 13 = results.
// Design review file 06-registration.html (22 Dec 2026): details come first so progress can be saved.
const RESULT_STEP = QUESTION_COUNT + 1;
const STORE = "ge-scorecard";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const COPY: Record<Weakest, "get" | "follow" | "keep" | "ahead"> = { get_clients: "get", follow_up: "follow", keep_clients: "keep", ahead: "ahead" };

// token: the private resume link for progress saved on the server (30 days).
type Contact = { first: string; email: string; remind: boolean; token?: string };
type Saved = { step: number; answers: (number | null)[]; contact?: Contact };
const blank = (): Saved => ({ step: 0, answers: Array(QUESTION_COUNT).fill(null) });

// Pixel custom events (and GA4 if it is ever added) plus George's own funnel log in Admin > Sign-ups.
function emit(event: Parameters<typeof logFunnel>[0], props: Record<string, string | number | boolean> = {}) {
  const w = window as unknown as { fbq?: (c: string, e: string, p?: object) => void; gtag?: (c: string, e: string, p?: object) => void };
  w.fbq?.("trackCustom", event, props);
  w.gtag?.("event", event, props);
  void logFunnel(event, props);
}

export function Scorecard({ questions, text }: { questions: Question[]; text: ScorecardText }) {
  const [s, setS] = useState<Saved>(blank);
  const [ready, setReady] = useState(false);
  const [form, setForm] = useState<Contact>({ first: "", email: "", remind: false });
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  // Restore progress after a refresh (this browser tab only) and start the step history.
  useEffect(() => {
    let saved = blank();
    try {
      const raw = localStorage.getItem(STORE);
      if (raw) {
        const v = JSON.parse(raw) as Saved;
        if (Number.isInteger(v.step) && v.step >= 0 && v.step <= RESULT_STEP && Array.isArray(v.answers) && v.answers.length === QUESTION_COUNT) saved = v;
      }
    } catch {}
    // Questions need saved details and results need all 12 answers; anything else goes back to registration.
    if (saved.step > 0 && !saved.contact) saved.step = 0;
    if (saved.step === RESULT_STEP && saved.answers.some((a) => a === null)) saved.step = 0;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- restore saved progress once after hydration
    setS(saved);
    // After a refresh mid-quiz, rebuild one history entry below the current step so Back stays on the page.
    window.history.replaceState({ ...window.history.state, geStep: saved.step > 0 ? Math.min(saved.step - 1, QUESTION_COUNT) : 0 }, "");
    if (saved.step > 0) window.history.pushState({ ...window.history.state, geStep: saved.step }, "");
    setReady(true);
    // Private resume link from a reminder email or "Copy private resume link": load the saved answers.
    const resume = new URLSearchParams(window.location.search).get("resume");
    if (resume) {
      window.history.replaceState({ ...window.history.state, geStep: 0 }, "", window.location.pathname);
      void loadScorecard(resume).then((r) => {
        if (!r) return setError("That resume link has expired. Enter your details to start again.");
        const next = r.answers.findIndex((a) => a === null);
        const step = r.completed || next === -1 ? RESULT_STEP : next + 1;
        moved.current = true;
        window.history.pushState({ ...window.history.state, geStep: step }, "");
        setS({ step, answers: r.answers, contact: { first: r.first, email: r.email, remind: r.remind, token: r.token } });
      });
    }
    const utm = readUtm() ?? {};
    const params = new URLSearchParams(window.location.search);
    for (const k of ["utm_source", "utm_medium", "utm_campaign"]) {
      const v = params.get(k);
      if (v) utm[k] = v;
    }
    emit("scorecard_view", utm);
    const onPop = (e: PopStateEvent) => {
      const step = typeof e.state?.geStep === "number" ? e.state.geStep : 0;
      moved.current = true;
      setS((cur) => ({ ...cur, step: step === RESULT_STEP && cur.answers.some((x) => x === null) ? 0 : step }));
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(STORE, JSON.stringify(s));
    } catch {}
  }, [s, ready]);

  // Move focus to the new heading so screen readers announce each step.
  useEffect(() => {
    if (!moved.current) return;
    moved.current = false;
    heading.current?.focus();
    window.scrollTo({ top: 0 });
  }, [s.step]);

  const go = useCallback((step: number, answers?: (number | null)[]) => {
    moved.current = true;
    window.history.pushState({ ...window.history.state, geStep: step }, "");
    setS((cur) => ({ ...cur, step, answers: answers ?? cur.answers }));
  }, []);

  const answer = (qi: number, points: number) => {
    const next = [...s.answers];
    next[qi] = points;
    emit("scorecard_answer", { question_id: qi + 1, points });
    if (qi + 1 < QUESTION_COUNT) {
      if (s.contact?.token) void saveScorecardProgress(s.contact.token, next, qi + 2).catch(() => null);
      return go(qi + 2, next);
    }
    finish(next.map((a) => a ?? 0));
  };

  const back = () => window.history.back();

  const answers = s.answers.map((a) => a ?? 0);
  const result = scoreAnswers(answers);

  // Registration: details first, so answers can be saved and (if ticked) unfinished assessments get reminders.
  const register = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.first.trim()) return setError("Please tell us your first name.");
    if (!EMAIL.test(form.email.trim())) return setError("Please enter a valid email address.");
    setError("");
    const contact = { first: form.first.trim(), email: form.email.trim(), remind: form.remind };
    track("Lead", { content_name: "Client Engine Scorecard" });
    emit("scorecard_start", { button: "register", remind: contact.remind });
    moved.current = true;
    window.history.pushState({ ...window.history.state, geStep: 1 }, "");
    setS((cur) => ({ ...cur, step: 1, contact }));
    // Save on the server for the resume link and reminders; the quiz carries on even if this fails.
    void startScorecard({ ...contact, utm: readUtm() })
      .then((r) => r.token && setS((cur) => (cur.contact ? { ...cur, contact: { ...cur.contact, token: r.token } } : cur)))
      .catch(() => null);
  };

  const [copied, setCopied] = useState("");
  const copyLink = async () => {
    const t = s.contact?.token;
    if (!t) return setCopied("Your link isn’t ready yet. Try again in a moment.");
    const url = `${window.location.origin}/scorecard/start?resume=${t}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopied("Link copied. Keep it private: anyone with it can see your answers.");
    } catch {
      setCopied(url);
    }
  };

  // After question 12: results show straight away; the save and results email run in the background and retry.
  const finish = (all: number[]) => {
    const c = s.contact;
    const r = scoreAnswers(all);
    go(RESULT_STEP, all);
    emit("scorecard_result", { weakest_system: r.weakest, score_total: r.total });
    if (!c) return;
    const payload = { first: c.first, email: c.email, consent: false, remind: c.remind, token: c.token, answers: all, utm: readUtm() };
    const attempt = async (n: number) => {
      const res = await submitScorecard(payload).catch(() => ({ ok: false }));
      if (!res.ok && n < 3) setTimeout(() => attempt(n + 1), 4000 * n);
    };
    void attempt(1);
  };

  const retake = () => go(1, Array(QUESTION_COUNT).fill(null));

  const k = COPY[result.weakest];
  const weakName = (sys: Weakest) => (sys === "get_clients" ? text.systems[0] : sys === "follow_up" ? text.systems[1] : text.systems[2]);
  const bars = [
    { key: "get_clients" as const, score: result.get },
    { key: "follow_up" as const, score: result.follow },
    { key: "keep_clients" as const, score: result.keep },
  ];
  const step = s.step;
  const qi = step - 1;
  const q = step >= 1 && step <= QUESTION_COUNT ? questions[qi] : null;
  const system = q ? text.systems[Math.floor(qi / 4)] : "";

  return (
    <section className="ge-wrap ge-narrow ge-sc" aria-live="polite">
      {step === 0 && (
        <div className="gf-capture">
          <p className="ge-eyebrow">Free scorecard · 12 questions</p>
          <h1 ref={heading} tabIndex={-1} style={{ outline: "none" }}>
            Where are you losing <em>potential clients?</em>
          </h1>
          <p className="ge-lead">Enter your details to start. We’ll save each answer so you can pause and pick up where you left off.</p>
          <form className="ge-form" onSubmit={register} noValidate>
            <label className="ge-field">
              First name
              <input name="name" autoComplete="given-name" maxLength={80} required value={form.first} onChange={(e) => setForm({ ...form, first: e.target.value })} />
            </label>
            <label className="ge-field">
              Email address
              <input type="email" name="email" autoComplete="email" maxLength={140} required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </label>
            <label className="ge-check">
              <input type="checkbox" name="remind" checked={form.remind} onChange={(e) => setForm({ ...form, remind: e.target.checked })} />
              If I leave early, email me up to three reminders over the next three days.
            </label>
            <small className="gf-fine">
              Reminders are optional. George Ogunbande will store your contact details and scorecard progress. You can unsubscribe anytime.{" "}
              <a href="/privacy" target="_blank" rel="noopener">
                Privacy policy
              </a>{" "}
              · <a href="/contact">Contact George</a>
            </small>
            {error ? (
              <p role="alert" className="ge-err">
                {error}
              </p>
            ) : null}
            <button type="submit" className="ge-btn">
              Start my free assessment
            </button>
            <small className="gf-fine">About 2 minutes · No credit card required</small>
          </form>
          <a className="gf-sub" href="/scorecard">
            Back to the overview
          </a>
        </div>
      )}

      {q && (
        <div className="ge-form" style={{ gap: 24 }}>
          <div className="ge-sc-top">
            <span className="ge-sc-chip">{system}</span>
            <b>
              {step} / {QUESTION_COUNT}
            </b>
          </div>
          <div className="ge-progress" role="progressbar" aria-valuemin={0} aria-valuemax={QUESTION_COUNT} aria-valuenow={step} aria-label="Progress">
            <i style={{ width: `${(step / QUESTION_COUNT) * 100}%` }} />
          </div>
          <h2 ref={heading} tabIndex={-1} className="ge-sc-q">
            {q.q}
          </h2>
          <div className="ge-answers">
            {q.a.map((label, points) => (
              <button key={points} type="button" className={`ge-answer${s.answers[qi] === points ? " is-on" : ""}`} onClick={() => answer(qi, points)}>
                <b className="gf-letter">{"ABC"[points]}</b>
                {label}
              </button>
            ))}
          </div>
          <button type="button" className="ge-back" onClick={back}>
            ← Back
          </button>
          <div className="gf-resume">
            <small>Your private link works for 30 days.</small>
            <button type="button" className="ge-back" onClick={copyLink}>
              Copy private resume link
            </button>
            <div role="status" className="gf-fine">
              {copied}
            </div>
          </div>
        </div>
      )}

      {step === RESULT_STEP && (
        <div className="ge-form" style={{ gap: 24 }}>
          <p className="ge-eyebrow">{result.weakest === "ahead" ? text.aheadLabel : `${text.weakLabel} ${weakName(result.weakest)}`}</p>
          <h2 ref={heading} tabIndex={-1} className="ge-res-h" style={{ marginTop: -10 }}>
            {text[`${k}Head`]}
          </h2>
          <div className="ge-bars">
            {bars.map((b) => {
              const weak = b.key === result.weakest;
              return (
                <div key={b.key} className={`ge-bar-row${weak ? " is-weak" : ""}`}>
                  <div>
                    <span>
                      {weakName(b.key)}
                      {weak ? " · Weakest" : ""}
                    </span>
                    <span>
                      {systemLabel(b.score)} · {b.score}/8
                    </span>
                  </div>
                  <div className="ge-bar" role="img" aria-label={`${weakName(b.key)}: ${b.score} out of 8`}>
                    <i style={{ width: `${(b.score / 8) * 100}%` }} />
                  </div>
                </div>
              );
            })}
            <p className="ge-small">Total score: {result.total}/24</p>
          </div>
          <p style={{ fontSize: 17, lineHeight: 1.65, color: "#5f686c" }}>{text[`${k}Body`]}</p>
          <div className="ge-fix">
            <p>{text.fixLabel}</p>
            <p>{text[`${k}Fix`]}</p>
          </div>
          <div className="ge-cta">
            <h3>{text.ctaTitle}</h3>
            <p>{text.ctaText}</p>
            <a
              href="/breakthrough"
              className="ge-pillbtn"
              onClick={() => emit("leak_audit_click", { weakest_system: result.weakest })}
            >
              {text.ctaButton}
            </a>
            <small>{text.ctaNote}</small>
          </div>
          <button type="button" className="ge-retake" onClick={retake}>
            {text.retake}
          </button>
        </div>
      )}

      <div className="ge-sc-foot">
        <span>{text.footLead}</span>
        <a href="/accelerator">{text.footLink}</a>
      </div>
    </section>
  );
}
