"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { WaitlistForm } from "../WaitlistForm";
import { recordScorecard } from "./actions";

type C = { slug: string; no: number; title: string; tagline: string; live: boolean };
type Q = { course: number; text: string };
export type ScorecardText = { questions: Q[]; areas: string[]; strong: string; solid: string; weak: string };


const ANSWERS = [
  { label: "Not yet", value: 0 },
  { label: "Sometimes", value: 1 },
  { label: "Yes", value: 2 },
];


export function Scorecard({ courses, text }: { courses: C[]; text: ScorecardText }) {
  const QUESTIONS = text.questions;
  const nos = [...new Set(QUESTIONS.map((q) => q.course))].sort((a, b) => a - b);
  const max = (no: number) => QUESTIONS.filter((q) => q.course === no).length * 2;
  const [answers, setAnswers] = useState<(number | null)[]>(QUESTIONS.map(() => null));
  const [done, setDone] = useState(false);
  const answered = answers.filter((a) => a !== null).length;

  if (done) {
    const total = answers.reduce<number>((n, a) => n + (a ?? 0), 0);
    const byCourse = nos.map((no) => ({
      no,
      score: QUESTIONS.reduce((n, q, i) => n + (q.course === no ? (answers[i] ?? 0) : 0), 0),
    }));
    // Weakest area first; a tie goes to the earlier course (the suggested order).
    const ranked = [...byCourse].sort((a, b) => a.score - b.score || a.no - b.no);
    const weakest = ranked.map((r) => courses.find((c) => c.no === r.no)).find(Boolean) ?? courses[0];
    const firstLive = ranked.map((r) => courses.find((c) => c.no === r.no)).find((c) => c?.live);
    const outOf = QUESTIONS.length * 2;
    const verdict = total >= outOf * 0.8 ? text.strong : total >= outOf * 0.5 ? text.solid : text.weak;
    return (
      <div className="ga-score">
        <div className="ga-score-total">
          <p className="ga-eyebrow">Your score</p>
          <div className="ga-price-amt">
            {total}
            <small>/ {outOf}</small>
          </div>
          <p>{verdict}</p>
        </div>
        <ol className="ga-score-bars">
          {byCourse.map((b) => (
            <li key={b.no}>
              <span>{text.areas[b.no - 1] ?? `Course ${b.no}`}</span>
              <div className="ga-progress" aria-label={`${b.score} out of ${max(b.no)}`}>
                <i style={{ width: `${Math.max(4, (b.score / Math.max(1, max(b.no))) * 100)}%` }} />
              </div>
              <em>
                {b.score}/{max(b.no)}
              </em>
            </li>
          ))}
        </ol>
        <div className="ga-score-next">
          <p className="ga-eyebrow">Start here</p>
          {!weakest ? null : weakest.live ? (
            <>
              <h2>{weakest.title}</h2>
              <p>{weakest.tagline}</p>
              <Link href={`/courses/${weakest.slug}`} className="ga-btn">
                Start course {weakest.no} free <ArrowRight size={16} />
              </Link>
            </>
          ) : (
            <>
              <h2>{weakest.title}</h2>
              <p>{weakest.tagline} This course opens soon. Get an email the day it does.</p>
              <WaitlistForm list={`course:${weakest.slug}`} button="Notify me" done="Thanks. We'll email you when it opens." compact />
              {firstLive && (
                <p style={{ marginTop: 16 }}>
                  In the meantime, your next biggest gap is covered by{" "}
                  <Link href={`/courses/${firstLive.slug}`} className="ga-link">
                    {firstLive.title}
                  </Link>
                  , free today.
                </p>
              )}
            </>
          )}
        </div>
        <button type="button" className="ga-link" onClick={() => { setAnswers(QUESTIONS.map(() => null)); setDone(false); }}>
          Take it again
        </button>
      </div>
    );
  }

  return (
    <form
      className="ga-quiz"
      onSubmit={(e) => {
        e.preventDefault();
        if (answered === QUESTIONS.length) {
          const a = answers.map((v) => v ?? 0);
          const total = a.reduce((n, v) => n + v, 0);
          const outOf = QUESTIONS.length * 2;
          const band = total >= outOf * 0.8 ? "strong" : total >= outOf * 0.5 ? "solid" : "weak";
          const areas = [1, 2, 3, 4, 5].map((no) => QUESTIONS.reduce((n, q, i) => n + (q.course === no ? a[i] : 0), 0));
          void recordScorecard(a, areas, band);
          setDone(true);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }
      }}
    >
      <div className="ga-progress" aria-label={`${answered} of ${QUESTIONS.length} answered`}>
        <i style={{ width: `${Math.max(4, (answered / QUESTIONS.length) * 100)}%` }} />
      </div>
      <ol>
        {QUESTIONS.map((q, i) => (
          <li key={i}>
            <fieldset>
              <legend>
                <span className="ga-no">{i + 1}</span> {q.text}
              </legend>
              <div className="ga-quiz-opts">
                {ANSWERS.map((a) => (
                  <label key={a.label} className={answers[i] === a.value ? "is-on" : undefined}>
                    <input type="radio" name={`q${i}`} value={a.value} checked={answers[i] === a.value} onChange={() => setAnswers((prev) => prev.map((v, k) => (k === i ? a.value : v)))} />
                    {a.label}
                  </label>
                ))}
              </div>
            </fieldset>
          </li>
        ))}
      </ol>
      <button type="submit" className="ga-btn" disabled={answered < QUESTIONS.length}>
        {answered < QUESTIONS.length ? `Answer all ${QUESTIONS.length} to see your score (${answered}/${QUESTIONS.length})` : "See my score"} <ArrowRight size={16} />
      </button>
    </form>
  );
}
