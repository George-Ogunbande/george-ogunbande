import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ArrowLeft, Download, Lock } from "lucide-react";
import { isLive, lessonPath, money, type Course, type Prices } from "@/lib/academy/catalog";
import { getAcademy } from "@/lib/academy/content";
import { getAccess, getProgress, getViewer } from "@/lib/academy/server";
import { VideoEmbed } from "@/components/academy/VideoEmbed";
import { ColdLeadCalc, FeedbackForm, LessonPicker, MarkDone, OneLiner, TaskCheck } from "../../AcademyClient";
import { AcademyFooter } from "../../AcademyBits";
import "../../academy.css";

type Props = { params: Promise<{ slug: string; lesson: string }> };

const parse = (seg: string) => {
  const m = seg.match(/^lesson-(\d{1,2})$/);
  return m ? Number(m[1]) : 0;
};

async function find(slug: string, seg: string) {
  const { courses, prices } = await getAcademy();
  const c = courses.find((x) => x.slug === slug);
  const n = parse(seg);
  if (!c || !isLive(c) || n < 1 || n > c.lessons.length) return null;
  return { c, n, lesson: c.lessons[n - 1], prices };
}

export async function generateStaticParams() {
  return (await getAcademy()).courses.filter(isLive).flatMap((c) => c.lessons.map((_, i) => ({ slug: c.slug, lesson: `lesson-${i + 1}` })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug, lesson } = await params;
  const f = await find(slug, lesson);
  if (!f) return { title: "Lesson not found", robots: { index: false } };
  return {
    title: `${f.lesson.title} (${f.c.title}, lesson ${f.n})`,
    description: f.lesson.summary,
    alternates: { canonical: lessonPath(f.c.slug, f.n) },
    // Lessons sit behind a free account, so the course page is the one search engines should show.
    robots: { index: false, follow: true },
  };
}

// The lesson player (handoff page 3). Every lesson is free with an account; Pro unlocks the workbook and feedback.
// Signed-out visitors see the lesson outline and a sign-up prompt that brings them back here.
export default async function LessonPage({ params }: Props) {
  const { slug, lesson } = await params;
  const f = await find(slug, lesson);
  if (!f) notFound();
  return (
    <div className="ga">
      <Suspense fallback={<Player {...f} done={new Set()} pro={false} signedIn={null} />}>
        <PlayerForViewer {...f} />
      </Suspense>
      <AcademyFooter />
    </div>
  );
}

async function PlayerForViewer({ c, n, lesson, prices }: { c: Course; n: number; lesson: Course["lessons"][number]; prices: Prices }) {
  await connection();
  const viewer = await getViewer();
  const [done, access] = await Promise.all([getProgress(viewer?.id, c.slug), getAccess(viewer?.id)]);
  return <Player c={c} n={n} lesson={lesson} done={done} pro={access.pro.has(c.slug)} signedIn={!!viewer} prices={prices} />;
}

function Player({ c, n, lesson, done, pro, signedIn, prices: PRICES }: { prices: Prices; c: Course; n: number; lesson: Course["lessons"][number]; done: Set<number>; pro: boolean; signedIn: boolean | null }) {
  const total = c.lessons.length;
  const here = lessonPath(c.slug, n);
  const next = n < total ? lessonPath(c.slug, n + 1) : `/courses/${c.slug}?finished=1`;
  const last = n === total;
  return (
    <div className="ga-player">
      <aside className="ga-side" aria-label="Lessons">
        <div className="ga-side-head">
          <Link href={`/courses/${c.slug}`}>
            <ArrowLeft size={13} style={{ verticalAlign: "-2px" }} /> Course overview
          </Link>
          <b>{c.title}</b>
          <div className="ga-progress" aria-hidden="true">
            <i style={{ width: `${Math.max(4, (done.size / total) * 100)}%` }} />
          </div>
          <span className="ga-small">
            {done.size} of {total} lessons done
          </span>
        </div>
        <ol>
          {c.lessons.map((l, i) => {
            const k = i + 1;
            return (
              <li key={l.title} className={done.has(k) ? "is-done" : undefined}>
                <Link href={lessonPath(c.slug, k)} className={k === n ? "is-on" : undefined} aria-current={k === n ? "page" : undefined}>
                  <span className="ga-dot">{done.has(k) ? "✓" : k}</span>
                  <span>
                    {l.title}
                    <small>{l.minutes} min</small>
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>
        <div className="ga-side-pro">
          <Lock size={15} aria-hidden="true" style={{ marginTop: 2 }} />
          <span>
            Workbook &amp; templates
            <small>{pro ? "Unlocked with Pro" : "Pro"}</small>
          </span>
        </div>
      </aside>

      <LessonPicker current={here} options={c.lessons.map((l, i) => ({ href: lessonPath(c.slug, i + 1), label: `${i + 1}. ${l.title}${done.has(i + 1) ? " (done)" : ""}` }))} />

      <main className="ga-main" id="main">
        <div>
          <p className="ga-eyebrow">
            Lesson {n} of {total} · {lesson.minutes} min · Free
          </p>
          <h1>{lesson.title}</h1>
        </div>

        {signedIn === false ? (
          <div className="ga-gate">
            <h2>Create a free account to watch</h2>
            <p>Every lesson is free. An account saves your progress, so you can pick up where you left off on any device. No card needed.</p>
            <div className="ga-row">
              <Link href={`/signup?next=${encodeURIComponent(here)}`} className="ga-btn">
                Create a free account
              </Link>
              <Link href={`/login?next=${encodeURIComponent(here)}`} className="ga-link">
                I already have one
              </Link>
            </div>
          </div>
        ) : (
          <>
            {lesson.video ? (
              <VideoEmbed src={lesson.video} title={`Lesson ${n}: ${lesson.title}`} />
            ) : (
              <div className="ga-video-empty">
                <small>Lesson {n} video</small>
                <p>The video for this lesson is coming soon. Start with the task below.</p>
              </div>
            )}

            {lesson.notes && (
              <div className="ga-notes">
                {lesson.notes.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </div>
            )}

            {lesson.task && (
              <div className="ga-task">
                <b>Do it now</b>
                <p>
                  {lesson.task.text}
                  {lesson.task.quote && (
                    <>
                      {" "}
                      <i>“{lesson.task.quote}”</i>
                    </>
                  )}
                </p>
                <TaskCheck id={`${c.slug}-${n}`} label={lesson.task.check} />
              </div>
            )}

            {lesson.tool === "cold-lead" && <ColdLeadCalc />}
            {lesson.tool === "one-liner" && <OneLiner />}

            {pro ? (
              <>
                <div className="ga-lock is-open">
                  <div>
                    <b>{lesson.workbook.title}</b>
                    <p>{lesson.workbook.url ? "Included with your Pro access." : "Included with your Pro access. George is finishing this one; it will appear here and arrive by email."}</p>
                  </div>
                  {lesson.workbook.url && (
                    <a href={lesson.workbook.url} target="_blank" rel="noopener noreferrer" className="ga-btn is-ghost">
                      <Download size={16} /> Download
                    </a>
                  )}
                </div>
                <FeedbackForm course={c.slug} lesson={n} />
              </>
            ) : (
              <div className="ga-lock">
                <div>
                  <b>
                    <Lock size={14} style={{ verticalAlign: "-1px" }} /> {lesson.workbook.title}
                  </b>
                  <p>
                    Included with Pro ({money(PRICES.pro)}) or All-Access ({money(PRICES.allAccessMonth)}/month). George reviews your work.
                  </p>
                </div>
                <Link href={`/courses/${c.slug}#pro`} className="ga-btn is-ghost">
                  Go Pro
                </Link>
              </div>
            )}

            {last && (
              <div className="ga-end">
                <h2>Fix all three leaks.</h2>
                <p>You&apos;ve finished the course. Save a seat at the free Client Engine workshop and build the whole system live with George.</p>
                <div>
                  <Link href="/client-engine/workshop" className="ga-btn">
                    Save my free seat
                  </Link>
                </div>
              </div>
            )}

            <div className="ga-nav">
              {n > 1 ? (
                <Link href={lessonPath(c.slug, n - 1)} className="ga-prev">
                  ← Previous
                </Link>
              ) : (
                <Link href={`/courses/${c.slug}`} className="ga-prev">
                  ← Course overview
                </Link>
              )}
              {signedIn && <MarkDone course={c.slug} lesson={n} done={done.has(n)} next={next} />}
            </div>
          </>
        )}
      </main>
    </div>
  );
}
