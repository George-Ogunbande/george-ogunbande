"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { WaitlistForm } from "../WaitlistForm";

type C = { slug: string; no: number; title: string; tagline: string; live: boolean };

// Two statements per course: course 1 clarity, 2 follow-up, 3 being found, 4 posting, 5 outreach.
const QUESTIONS: { course: number; text: string }[] = [
  { course: 1, text: "A stranger could explain what I do after reading my bio once." },
  { course: 1, text: "Most of my enquiries come from the kind of customer I actually want." },
  { course: 2, text: "I follow up every quote or enquiry at least twice before giving up." },
  { course: 2, text: "I know roughly how much money is sitting in quotes nobody answered." },
  { course: 3, text: "I show up on Google when someone nearby searches for what I do." },
  { course: 3, text: "My Google profile is complete and has reviews from the last month." },
  { course: 4, text: "My posts start conversations or bookings, not just likes." },
  { course: 4, text: "I know which of my posts actually bring in customers." },
  { course: 5, text: "I reach out to new potential customers every single week." },
  { course: 5, text: "I could name 20 people or businesses who would be ideal clients." },
];

const ANSWERS = [
  { label: "Not yet", value: 0 },
  { label: "Sometimes", value: 1 },
  { label: "Yes", value: 2 },
];

const AREA: Record<number, string> = { 1: "Being clear", 2: "Following up", 3: "Being found", 4: "Posting that works", 5: "Reaching out" };

export function Scorecard({ courses }: { courses: C[] }) {
  const [answers, setAnswers] = useState<(number | null)[]>(QUESTIONS.map(() => null));
  const [done, setDone] = useState(false);
  const answered = answers.filter((a) => a !== null).length;

  if (done) {
    const total = answers.reduce<number>((n, a) => n + (a ?? 0), 0);
    const byCourse = [1, 2, 3, 4, 5].map((no) => ({
      no,
      score: QUESTIONS.reduce((n, q, i) => n + (q.course === no ? (answers[i] ?? 0) : 0), 0),
    }));
    // Weakest area first; a tie goes to the earlier course (the suggested order).
    const ranked = [...byCourse].sort((a, b) => a.score - b.score || a.no - b.no);
    const weakest = courses.find((c) => c.no === ranked[0].no)!;
    const firstLive = ranked.map((r) => courses.find((c) => c.no === r.no)!).find((c) => c.live);
    const verdict = total >= 16 ? "Strong. A few small fixes and your system runs itself." : total >= 10 ? "Solid base, with clear leaks to fix." : "Customers are slipping through the cracks. Good news: the fixes are simple.";
    return (
      <div className="ga-score">
        <div className="ga-score-total">
          <p className="ga-eyebrow">Your score</p>
          <div className="ga-price-amt">
            {total}
            <small>/ 20</small>
          </div>
          <p>{verdict}</p>
        </div>
        <ol className="ga-score-bars">
          {byCourse.map((b) => (
            <li key={b.no}>
              <span>{AREA[b.no]}</span>
              <div className="ga-progress" aria-label={`${b.score} out of 4`}>
                <i style={{ width: `${Math.max(4, (b.score / 4) * 100)}%` }} />
              </div>
              <em>{b.score}/4</em>
            </li>
          ))}
        </ol>
        <div className="ga-score-next">
          <p className="ga-eyebrow">Start here</p>
          {weakest.live ? (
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
          <li key={q.text}>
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
