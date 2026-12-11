import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { Check, Clock, PlayCircle } from "lucide-react";
import { JsonLd, breadcrumbs, faqPage } from "@/lib/seo";
import { isLive, lessonPath, money, type Course, type Prices } from "@/lib/academy/catalog";
import { getAcademy, getCourse } from "@/lib/academy/content";
import { confirmReturn, getAccess, getProgress, getViewer } from "@/lib/academy/server";
import { VideoEmbed } from "@/components/academy/VideoEmbed";
import { WaitlistForm } from "../../WaitlistForm";
import { PurchaseTracker, ResumeCheckout } from "../AcademyClient";
import { AcademyFooter, WorkshopBand } from "../AcademyBits";
import "../academy.css";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ paid?: string; session_id?: string; buy?: string; interval?: string; checkout?: string }> };

export async function generateStaticParams() {
  return (await getAcademy()).courses.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await getCourse((await params).slug);
  if (!c) return { title: "Course not found", robots: { index: false } };
  return {
    title: `${c.title}: free course`,
    description: `${c.tagline} ${c.lessonCount} free video lessons from George Ogunbande.`,
    alternates: { canonical: `/courses/${c.slug}` },
    robots: isLive(c) ? undefined : { index: false },
  };
}

const faq = (c: Course): string[][] => [
  ["Is it really free?", "Yes. Every lesson and video. Pro adds the workbook, templates and feedback."],
  ["Do I need the other courses first?", "No. Start wherever your problem is. We suggest an order, but nothing is locked."],
  ["How long does it take?", `About ${c.hours} hours across ${c.lessonCount} lessons. Most people finish in a week.`],
  ["What if Pro isn’t for me?", "Ask for a refund within 14 days."],
];

// One course (handoff page 2): intro video, the free lessons, the Pro box and the FAQ. Unknown slugs get a real 404.
export default async function CoursePage({ params, searchParams }: Props) {
  const { prices: PRICES, program: PROGRAM } = await getAcademy();
  const c = await getCourse((await params).slug);
  if (!c) notFound();
  const live = isLive(c);
  return (
    <div className="ga">
      {live && (
        <JsonLd
          data={[
            breadcrumbs([
              { name: "Free courses", path: "/courses" },
              { name: c.title, path: `/courses/${c.slug}` },
            ]),
            faqPage(faq(c)),
          ]}
        />
      )}
      <Suspense fallback={null}>
        <Status c={c} searchParams={searchParams} prices={PRICES} />
      </Suspense>
      <nav className="ga-crumbs" aria-label="Breadcrumb">
        <Link href="/courses">Free courses</Link> / Program {PROGRAM.no}: {PROGRAM.title} / {c.title}
      </nav>

      <section className="ga-hero">
        <div>
          <p className="ga-eyebrow">
            Course {c.no} · Program {PROGRAM.no}: {PROGRAM.title}
          </p>
          <h1>{c.title}</h1>
          <p className="ga-lead">{c.tagline}</p>
          <ul className="ga-meta">
            <li>
              <PlayCircle size={15} aria-hidden="true" /> {c.lessonCount} video lessons
            </li>
            <li>
              <Clock size={15} aria-hidden="true" /> About {c.hours} hours
            </li>
            <li>
              <Check size={15} aria-hidden="true" /> Every lesson free
            </li>
          </ul>
          {live ? (
            <div className="ga-hero-ctas">
              <Suspense
                fallback={
                  <Link href={lessonPath(c.slug, 1)} className="ga-btn">
                    Start lesson 1 free
                  </Link>
                }
              >
                <StartButton c={c} />
              </Suspense>
              <a href="#pro" className="ga-link">
                or go Pro for {money(PRICES.pro)}
              </a>
            </div>
          ) : (
            <div className="ga-hero-ctas" style={{ display: "block" }}>
              <p className="ga-small" style={{ margin: "0 0 10px" }}>
                This course is coming soon. Get an email the day it opens.
              </p>
              <WaitlistForm list={`course:${c.slug}`} button="Notify me" done="Thanks. We'll email you when it opens." />
            </div>
          )}
        </div>
        {c.introVideo ? (
          <VideoEmbed src={c.introVideo} title={`${c.title}: intro`} />
        ) : (
          <div className="ga-video-empty">
            <small>Course {c.no}</small>
            <p>{live ? "Watch the lessons free, at your own pace. The 60-second intro video is coming soon." : "Opening soon. Join the list above and you’ll be first in."}</p>
          </div>
        )}
      </section>

      {c.outcomes && (
        <section className="ga-sec is-cream" style={{ paddingTop: 44, paddingBottom: 44 }}>
          <div className="ga-outcomes">
            {c.outcomes.map((o) => (
              <div key={o.title}>
                <b>{o.title}</b>
                <p>{o.text}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {live && (
        <section className="ga-sec">
          <div className="ga-split">
            <div>
              <p className="ga-eyebrow">What’s inside</p>
              <h2>{c.lessons.length} lessons, all free</h2>
              <Suspense fallback={<LessonList c={c} done={new Set()} />}>
                <LessonListWithProgress c={c} />
              </Suspense>
              {c.forWho && (
                <div className="ga-who">
                  <p className="ga-eyebrow">Who it’s for</p>
                  <ul>
                    {c.forWho.map((w) => (
                      <li key={w}>{w}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            <Suspense fallback={<ProBox c={c} owned={false} prices={PRICES} />}>
              <ProBoxForViewer c={c} prices={PRICES} />
            </Suspense>
          </div>
        </section>
      )}

      <section className="ga-sec is-cream">
        <p className="ga-eyebrow">Questions</p>
        <h2 style={{ fontSize: "clamp(26px, 2.8vw, 32px)", margin: "0 0 24px" }}>Before you start</h2>
        <div className="ga-faq">
          {faq(c).map(([q, a]) => (
            <div key={q}>
              <b>{q}</b>
              <p>{a}</p>
            </div>
          ))}
        </div>
      </section>

      <WorkshopBand />
      <AcademyFooter />
    </div>
  );
}

function LessonList({ c, done }: { c: Course; done: Set<number> }) {
  return (
    <ol className="ga-lessons">
      {c.lessons.map((l, i) => (
        <li key={l.title} className={done.has(i + 1) ? "is-done" : undefined}>
          <Link href={lessonPath(c.slug, i + 1)}>
            <span className="ga-no">{done.has(i + 1) ? <Check size={18} aria-label="Done" /> : i + 1}</span>
            <span>
              <b>{l.title}</b>
              <span>{l.summary}</span>
            </span>
            <em>{l.minutes} min · Free</em>
          </Link>
        </li>
      ))}
    </ol>
  );
}

async function LessonListWithProgress({ c }: { c: Course }) {
  await connection();
  const viewer = await getViewer();
  return <LessonList c={c} done={await getProgress(viewer?.id, c.slug)} />;
}

async function StartButton({ c }: { c: Course }) {
  await connection();
  const viewer = await getViewer();
  const done = await getProgress(viewer?.id, c.slug);
  const next = c.lessons.findIndex((_, i) => !done.has(i + 1)) + 1;
  const label = done.size === 0 ? "Start lesson 1 free" : next ? `Continue with lesson ${next}` : "Review the course";
  return (
    <Link href={lessonPath(c.slug, next || 1)} className="ga-btn">
      {label}
    </Link>
  );
}

function ProBox({ c, owned, subscribed = false, prices: PRICES }: { c: Course; owned: boolean; subscribed?: boolean; prices: Prices }) {
  if (owned)
    return (
      <aside className="ga-pro is-owned" id="pro">
        <p className="ga-eyebrow" style={{ margin: 0, color: "#2f7a4a" }}>
          You have Pro
        </p>
        <h3>Your workbook, templates and feedback are unlocked.</h3>
        <p className="ga-small">Open any lesson to download its workbook or send your work to George.</p>
        <Link href={lessonPath(c.slug, 1)} className="ga-btn is-wide">
          Go to the lessons
        </Link>
        {subscribed && (
          <form action="/api/academy/portal" method="post">
            <button type="submit" className="ga-link">
              Manage your All-Access subscription
            </button>
          </form>
        )}
      </aside>
    );
  return (
    <aside className="ga-pro" id="pro">
      <p className="ga-eyebrow" style={{ margin: 0 }}>
        Go Pro
      </p>
      <h3>Want it done, not just learned?</h3>
      <div className="ga-price-amt">
        {money(PRICES.pro)}
        <small>once</small>
      </div>
      <ul>
        {(c.proItems ?? ["The workbook and templates", "Feedback from George on your work", "Keep it forever"]).map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
      <form action="/api/academy/checkout" method="post">
        <input type="hidden" name="plan" value="pro" />
        <input type="hidden" name="course" value={c.slug} />
        <button type="submit" className="ga-btn is-wide">
          Go Pro, {money(PRICES.pro)}
        </button>
      </form>
      <form action="/api/academy/checkout" method="post" style={{ textAlign: "center" }}>
        <input type="hidden" name="plan" value="all_access" />
        <input type="hidden" name="interval" value="month" />
        <input type="hidden" name="course" value={c.slug} />
        <button type="submit" className="ga-link">
          Or every course for {money(PRICES.allAccessMonth)}/month
        </button>
      </form>
      <p className="ga-small">14-day refund. Prices in Canadian dollars. The {money(PRICES.program)} program with live build day and certificate opens soon.</p>
    </aside>
  );
}

async function ProBoxForViewer({ c, prices }: { c: Course; prices: Prices }) {
  await connection();
  const viewer = await getViewer();
  const access = await getAccess(viewer?.id);
  return <ProBox c={c} owned={access.pro.has(c.slug)} subscribed={access.subscription} prices={prices} />;
}

async function Status({ c, searchParams, prices: PRICES }: { c: Course; searchParams: Props["searchParams"]; prices: Prices }) {
  await connection();
  const sp = await searchParams;
  const viewer = await getViewer();
  if (sp.paid && viewer) {
    await confirmReturn(sp.session_id, viewer.id);
    const value = sp.paid === "pro" ? PRICES.pro : sp.paid === "program" ? PRICES.program : PRICES.allAccessMonth;
    return (
      <>
        <PurchaseTracker plan={sp.paid} value={value} />
        <p className="ga-alert is-ok" role="status" style={{ marginTop: 20 }}>
          Payment received. Pro is unlocked for {sp.paid === "pro" ? c.title : "every course"}. A receipt is on its way by email.
        </p>
      </>
    );
  }
  if (sp.buy && viewer) return <ResumeCheckout plan={sp.buy} course={c.slug} interval={sp.interval} />;
  if (sp.checkout)
    return (
      <p className="ga-alert" role="alert" style={{ marginTop: 20 }}>
        {sp.checkout === "unavailable" ? "Payments open very soon. In the meantime every lesson is free." : "Checkout didn't start. Please try again in a moment."}
      </p>
    );
  return null;
}
