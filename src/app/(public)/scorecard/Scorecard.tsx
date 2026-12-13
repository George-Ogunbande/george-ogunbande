"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { logFunnel, submitScorecard } from "../funnel-actions";
import { readUtm, track } from "@/lib/academy/track";
import { QUESTION_COUNT, scoreAnswers, systemLabel, type Weakest } from "@/lib/scorecard";

type Question = { q: string; a: [string, string, string] };
export type ScorecardText = Record<
  | "eyebrow" | "title" | "lead" | "startButton" | "startNote" | "footLead" | "footLink"
  | "gateEyebrow" | "gateTitle" | "gateText" | "consent" | "gateButton" | "gateNote"
  | "weakLabel" | "aheadLabel" | "fixLabel" | "ctaTitle" | "ctaText" | "ctaButton" | "ctaNote" | "retake"
  | "getHead" | "getBody" | "getFix" | "followHead" | "followBody" | "followFix" | "keepHead" | "keepBody" | "keepFix" | "aheadHead" | "aheadBody" | "aheadFix",
  string
> & { systems: string[]; businessTypes: string[] };

// Steps: 0 = landing, 1-12 = questions, 13 = email capture, 14 = results.
const EMAIL_STEP = QUESTION_COUNT + 1;
const RESULT_STEP = QUESTION_COUNT + 2;
const STORE = "ge-scorecard";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const COPY: Record<Weakest, "get" | "follow" | "keep" | "ahead"> = { get_clients: "get", follow_up: "follow", keep_clients: "keep", ahead: "ahead" };

type Saved = { step: number; answers: (number | null)[] };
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
  const [form, setForm] = useState({ first: "", email: "", type: "", consent: false });
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  // Restore progress after a refresh (this browser tab only) and start the step history.
  useEffect(() => {
    let saved = blank();
    try {
      const raw = sessionStorage.getItem(STORE);
      if (raw) {
        const v = JSON.parse(raw) as Saved;
        if (Number.isInteger(v.step) && v.step >= 0 && v.step <= RESULT_STEP && Array.isArray(v.answers) && v.answers.length === QUESTION_COUNT) saved = v;
      }
    } catch {}
    // Results need all 12 answers and the email step first; anything else falls back to the email step.
    if (saved.step === RESULT_STEP && saved.answers.some((a) => a === null)) saved.step = 0;
    setS(saved);
    // After a refresh mid-quiz, rebuild one history entry below the current step so Back stays on the page.
    window.history.replaceState({ ...window.history.state, geStep: saved.step > 0 ? Math.min(saved.step - 1, EMAIL_STEP) : 0 }, "");
    if (saved.step > 0) window.history.pushState({ ...window.history.state, geStep: saved.step }, "");
    setReady(true);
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
      sessionStorage.setItem(STORE, JSON.stringify(s));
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
    setS((cur) => ({ step, answers: answers ?? cur.answers }));
  }, []);

  const start = (button: "hero" | "bottom") => {
    emit("scorecard_start", { button });
    go(1);
  };

  const answer = (qi: number, points: number) => {
    const next = [...s.answers];
    next[qi] = points;
    emit("scorecard_answer", { question_id: qi + 1, points });
    go(qi + 1 < QUESTION_COUNT ? qi + 2 : EMAIL_STEP, next);
  };

  const back = () => window.history.back();

  const answers = s.answers.map((a) => a ?? 0);
  const result = scoreAnswers(answers);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.first.trim()) return setError("Please tell us your first name.");
    if (!EMAIL.test(form.email.trim())) return setError("Please enter a valid email address.");
    if (!text.businessTypes.includes(form.type)) return setError("Please choose what kind of business you run.");
    setError("");
    const payload = { first: form.first, email: form.email, businessType: form.type, consent: form.consent, answers, utm: readUtm() };
    track("Lead", { content_name: "Client Engine Scorecard" });
    // Results show straight away; the save and results email run in the background and retry if they fail.
    go(RESULT_STEP);
    emit("scorecard_result", { weakest_system: result.weakest, score_total: result.total });
    const attempt = async (n: number) => {
      const res = await submitScorecard(payload).catch(() => ({ ok: false }));
      if (!res.ok && n < 3) setTimeout(() => attempt(n + 1), 4000 * n);
    };
    void attempt(1);
  };

  const retake = () => {
    setForm({ first: "", email: "", type: "", consent: false });
    go(0, Array(QUESTION_COUNT).fill(null));
  };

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
        <div className="ge-form" style={{ gap: 18 }}>
          <p className="ge-eyebrow">{text.eyebrow}</p>
          <h1 ref={heading} tabIndex={-1} style={{ outline: "none" }}>
            {text.title}
          </h1>
          <p className="ge-lead">{text.lead}</p>
          <div className="ge-chips" style={{ gap: 8 }}>
            {text.systems.map((n) => (
              <span key={n} className="ge-sc-chip">
                {n}
              </span>
            ))}
          </div>
          <div className="ge-chips" style={{ alignItems: "center", gap: 16, marginTop: 6 }}>
            <button type="button" className="ge-btn ge-start" onClick={() => start("hero")}>
              {text.startButton}
            </button>
            <span className="ge-small" style={{ fontSize: 14 }}>
              {text.startNote}
            </span>
          </div>
        </div>
      )}

      {q && (
        <div className="ge-form" style={{ gap: 24 }}>
          <div className="ge-sc-top">
            <span>
              Question {step} of {QUESTION_COUNT}
            </span>
            <span>{system}</span>
          </div>
          <div className="ge-progress" role="progressbar" aria-valuemin={0} aria-valuemax={QUESTION_COUNT} aria-valuenow={qi} aria-label="Progress">
            <i style={{ width: `${(qi / QUESTION_COUNT) * 100}%` }} />
          </div>
          <h2 ref={heading} tabIndex={-1} className="ge-sc-q">
            {q.q}
          </h2>
          <div className="ge-answers">
            {q.a.map((label, points) => (
              <button key={points} type="button" className={`ge-answer${s.answers[qi] === points ? " is-on" : ""}`} onClick={() => answer(qi, points)}>
                {label}
              </button>
            ))}
          </div>
          <button type="button" className="ge-back" onClick={back}>
            ← Back
          </button>
        </div>
      )}

      {step === EMAIL_STEP && (
        <form className="ge-gate" onSubmit={submit} noValidate>
          <p className="ge-eyebrow">{text.gateEyebrow}</p>
          <h2 ref={heading} tabIndex={-1}>
            {text.gateTitle}
          </h2>
          <p style={{ fontSize: 16, lineHeight: 1.55, color: "#5f686c" }}>{text.gateText}</p>
          <label className="ge-field">
            First name
            <input type="text" autoComplete="given-name" required value={form.first} onChange={(e) => setForm({ ...form, first: e.target.value })} />
          </label>
          <label className="ge-field">
            Email
            <input type="email" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </label>
          <label className="ge-field">
            What kind of business do you run?
            <select required value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
              <option value="" disabled>
                Choose one
              </option>
              {text.businessTypes.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </label>
          <label className="ge-check">
            <input type="checkbox" checked={form.consent} onChange={(e) => setForm({ ...form, consent: e.target.checked })} />
            {text.consent}
          </label>
          {error && (
            <p className="ge-err" role="alert">
              {error}
            </p>
          )}
          <button type="submit" className="ge-btn">
            {text.gateButton}
          </button>
          <p style={{ fontSize: 12, color: "#5f686c" }}>
            {text.gateNote} <a href="/privacy">Privacy Policy</a>
          </p>
        </form>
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
              href={`/leak-audit?system=${result.weakest}&score=${result.total}`}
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
        <a href="/client-engine#install">{text.footLink}</a>
      </div>
    </section>
  );
}
