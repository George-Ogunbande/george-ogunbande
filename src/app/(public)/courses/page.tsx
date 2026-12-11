import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ArrowRight } from "lucide-react";
import { isLive, lessonPath, money, programOpen, type Course, type Prices } from "@/lib/academy/catalog";
import { getAcademy } from "@/lib/academy/content";
import { confirmReturn, getAccess, getAllProgress, getViewer } from "@/lib/academy/server";
import { VideoEmbed } from "@/components/academy/VideoEmbed";
import { WaitlistForm } from "../WaitlistForm";
import { AllAccessCard, PurchaseTracker, ResumeCheckout } from "./AcademyClient";
import { AcademyFooter, WorkshopBand } from "./AcademyBits";
import "./academy.css";

export const metadata: Metadata = {
  title: "Free courses: Autopilot Academy",
  description: "Short, practical courses for salons, barbers, spas, studios and other owner-run businesses. Every lesson is free. Go Pro for the workbook, templates and feedback.",
  alternates: { canonical: "/courses" },
};

type Search = Promise<{ paid?: string; session_id?: string; buy?: string; interval?: string; checkout?: string }>;

// Autopilot Academy course library (handoff page 1): hero, Program 1 grid, Free vs Pro pricing, workshop band.
export default async function CoursesPage({ searchParams }: { searchParams: Search }) {
  const { courses: ACADEMY_COURSES, prices: PRICES, videos: ACADEMY_VIDEOS, program: PROGRAM } = await getAcademy();
  const live = ACADEMY_COURSES.filter(isLive);
  const first = live[0];
  const PICKS = ACADEMY_COURSES.filter((c) => c.no <= 3);
  return (
    <div className="ga">
      <Suspense fallback={null}>
        <Status searchParams={searchParams} prices={PRICES} />
      </Suspense>

      <section className="ga-hero">
        <div>
          <p className="ga-eyebrow">Autopilot Academy · Free courses</p>
          <h1>
            Get more customers.
            <br />
            Learn it free. Build it this week.
          </h1>
          <p className="ga-lead">
            Short, practical courses for salons, barbers, spas, studios and other owner-run businesses. Every lesson is free. Go Pro when you want the workbook, templates and feedback to get it done.
          </p>
          <div className="ga-hero-ctas">
            {first ? (
              <Link href={lessonPath(first.slug, 1)} className="ga-btn">
                Start with course {first.no}, free
              </Link>
            ) : (
              <a href="#program" className="ga-btn">
                See the courses
              </a>
            )}
            <Link href="/scorecard" className="ga-btn is-ghost">
              Take the 3-minute scorecard
            </Link>
          </div>
          <p className="ga-small">No card needed to start · Your progress is saved</p>
        </div>
        {ACADEMY_VIDEOS.whyLearn ? (
          <VideoEmbed src={ACADEMY_VIDEOS.whyLearn} title="Why learn with George" />
        ) : (
          <div className="ga-picker">
            <p className="ga-eyebrow" style={{ margin: 0 }}>
              Not sure where to start?
            </p>
            {PICKS.map((c, i) => (
              <p key={c.slug}>
                <b>{["People don’t get what you do?", "Quotes and DMs that went quiet?", "Not showing up on Google?"][i]}</b>
                <Link href={`/courses/${c.slug}`}>{c.title} →</Link>
              </p>
            ))}
          </div>
        )}
      </section>

      <section className="ga-sec is-cream" id="program">
        <div className="ga-head">
          <div>
            <p className="ga-eyebrow">Program {PROGRAM.no}</p>
            <h2>{PROGRAM.title}</h2>
            <p>Five courses, in a suggested order. Start with any of them.</p>
          </div>
          <p className="ga-small">
            {live.length} open now · {ACADEMY_COURSES.length - live.length} coming soon
          </p>
        </div>
        <Suspense fallback={<Grid progress={{}} courses={ACADEMY_COURSES} programNo={PROGRAM.no} />}>
          <GridWithProgress courses={ACADEMY_COURSES} programNo={PROGRAM.no} />
        </Suspense>
      </section>

      <section className="ga-sec ga-center" id="pricing">
        <p className="ga-eyebrow">Free vs Pro</p>
        <h2>Learn it free. Go Pro to get it done.</h2>
        <p>Every lesson and video is free, forever. Pro is the doing part.</p>
        <div className="ga-prices">
          <div className="ga-price">
            <h3>Free</h3>
            <div className="ga-price-amt">$0</div>
            <ul>
              <li>All lessons and videos</li>
              <li>Do-it-now tasks</li>
              <li>Progress saved</li>
            </ul>
            {first ? (
              <Link href={lessonPath(first.slug, 1)} className="ga-btn is-ghost is-wide">
                Start free
              </Link>
            ) : (
              <Link href="/signup?next=/courses" className="ga-btn is-ghost is-wide">
                Create a free account
              </Link>
            )}
          </div>
          <div className="ga-price">
            <h3>Pro, one course</h3>
            <div className="ga-price-amt">
              {money(PRICES.pro)}
              <small>once</small>
            </div>
            <ul>
              <li>Workbook and templates</li>
              <li>Feedback from George on your work</li>
              <li>Keep it forever</li>
            </ul>
            <a href={first ? `/courses/${first.slug}#pro` : "#program"} className="ga-btn is-ghost is-wide">
              Go Pro
            </a>
          </div>
          <AllAccessCard prices={PRICES} />
          <div className="ga-price">
            <h3>Customer Growth Program</h3>
            <div className="ga-price-amt">
              {money(PRICES.program)}
              <small>once</small>
            </div>
            <p className="ga-small" style={{ margin: 0 }}>
              {programOpen(ACADEMY_COURSES) ? "All 5 courses are live" : "Opens when all 5 courses are live"}
            </p>
            <ul>
              <li>Pro for all 5 courses</li>
              <li>Live build day with George</li>
              <li>Certificate in Customer Growth</li>
            </ul>
            {programOpen(ACADEMY_COURSES) ? (
              <form action="/api/academy/checkout" method="post">
                <input type="hidden" name="plan" value="program" />
                <button type="submit" className="ga-btn is-ghost is-wide">
                  Join the program
                </button>
              </form>
            ) : (
              <button type="button" className="ga-btn is-disabled is-wide" disabled>
                Coming soon
              </button>
            )}
          </div>
        </div>
        <p className="ga-note">Prices in Canadian dollars. 14-day refund on every paid option.</p>
        <Suspense fallback={null}>
          <ManageSubscription />
        </Suspense>
      </section>

      <WorkshopBand />
      <AcademyFooter />
    </div>
  );
}

async function GridWithProgress({ courses, programNo }: { courses: Course[]; programNo: number }) {
  await connection();
  const viewer = await getViewer();
  return <Grid progress={await getAllProgress(viewer?.id)} courses={courses} programNo={programNo} />;
}

function Grid({ progress, courses, programNo }: { progress: Record<string, number>; courses: Course[]; programNo: number }) {
  return (
    <div className="ga-grid">
      {courses.map((c) => (
        <CourseCard key={c.slug} c={c} done={progress[c.slug] ?? 0} />
      ))}
      <div className="ga-card is-cert">
        <h3>Certificate in Customer Growth</h3>
        <p>Finish all 5 courses with Pro to earn it. Opens when Program {programNo} is complete.</p>
        <WaitlistForm list="program" button="Get notified" compact />
      </div>
    </div>
  );
}

function CourseCard({ c, done }: { c: Course; done: number }) {
  if (!isLive(c))
    return (
      <div className="ga-card is-soon">
        <div className="ga-card-art">
          <small>COURSE {c.no}</small>
          <b>{c.title}</b>
        </div>
        <div className="ga-card-body">
          <span className="ga-tag is-grey">Coming soon</span>
          <h3>{c.title}</h3>
          <p>{c.tagline}</p>
          <span className="ga-small">
            {c.lessonCount} lessons · {c.hours} hours
          </span>
          <WaitlistForm list={`course:${c.slug}`} button="Notify me" done="Thanks. We'll email you when it opens." compact />
        </div>
      </div>
    );
  const total = c.lessons.length;
  return (
    <Link href={`/courses/${c.slug}`} className="ga-card">
      <div className="ga-card-art">
        <small>COURSE {c.no}</small>
        <b>{c.title}</b>
      </div>
      {done > 0 && (
        <div className="ga-progress" aria-label={`${done} of ${total} lessons done`}>
          <i style={{ width: `${Math.min(100, (done / total) * 100)}%` }} />
        </div>
      )}
      <div className="ga-card-body">
        {c.badge && <span className={`ga-tag${c.no === 1 ? " is-orange" : ""}`}>{c.badge}</span>}
        <h3>{c.title}</h3>
        <p>{c.tagline}</p>
        <span className="ga-small">
          {total} lessons · {c.hours} hours · every lesson free
        </span>
        <span className="ga-card-cta">
          {done >= total ? "Review the course" : done > 0 ? `Continue (${done} of ${total} done)` : "Start free"} <ArrowRight size={14} style={{ verticalAlign: "-2px" }} />
        </span>
      </div>
    </Link>
  );
}

// Confirms a purchase on return from Stripe, resumes a checkout started before sign-up, or explains a failed one.
async function Status({ searchParams, prices: PRICES }: { searchParams: Search; prices: Prices }) {
  await connection();
  const sp = await searchParams;
  const viewer = await getViewer();
  if (sp.paid && viewer) {
    await confirmReturn(sp.session_id, viewer.id);
    const value = sp.paid === "program" ? PRICES.program : sp.paid === "pro" ? PRICES.pro : PRICES.allAccessMonth;
    return (
      <>
        <PurchaseTracker plan={sp.paid} value={value} />
        <p className="ga-alert is-ok" role="status" style={{ marginTop: 20 }}>
          Payment received. Pro is unlocked on every course you have access to. A receipt is on its way by email.
        </p>
      </>
    );
  }
  if (sp.buy && viewer) return <ResumeCheckout plan={sp.buy} interval={sp.interval} />;
  if (sp.checkout)
    return (
      <p className="ga-alert" role="alert" style={{ marginTop: 20 }}>
        {sp.checkout === "unavailable" ? "Payments open very soon. In the meantime every lesson is free." : "Checkout didn't start. Please try again in a moment."}
      </p>
    );
  return null;
}

async function ManageSubscription() {
  await connection();
  const viewer = await getViewer();
  if (!viewer) return null;
  const access = await getAccess(viewer.id);
  if (!access.subscription) return null;
  return (
    <form action="/api/academy/portal" method="post" style={{ marginTop: 12 }}>
      <button type="submit" className="ga-link">
        Manage your All-Access subscription
      </button>
    </form>
  );
}
