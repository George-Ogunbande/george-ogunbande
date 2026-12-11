import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { BarChart3, ExternalLink, Plus, Settings2 } from "lucide-react";
import { requireAdmin } from "@/lib/admin";
import { isLive, money } from "@/lib/academy/catalog";
import { loadAcademy } from "@/lib/academy/content";

export const metadata = { title: "Courses" };

// Admin > Courses: the free courses at /courses. Everything on the course library, course pages and lessons is
// edited here.
export default function AdminCourses() {
  return (
    <div className="et-page">
      <div className="et-page-head">
        <div>
          <h1>Courses</h1>
          <p className="et-muted">The free courses at /courses. Edit a course to change its page, lessons, videos, tasks and workbooks.</p>
        </div>
        <div className="et-row" style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <Link href="/admin/courses/settings" className="et-btn et-btn-ghost">
            <Settings2 size={16} /> Prices and videos
          </Link>
          <Link href="/admin/courses/academy" className="et-btn et-btn-ghost">
            <BarChart3 size={16} /> Numbers
          </Link>
          <Link href="/admin/courses/new" className="et-btn et-btn-primary">
            <Plus size={16} /> New course
          </Link>
        </div>
      </div>
      <Suspense fallback={<div className="et-skel" style={{ height: 420 }} />}>
        <List />
      </Suspense>
    </div>
  );
}

async function List() {
  await connection();
  const { db } = await requireAdmin("courses");
  const [{ courses, prices }, { data: progress }, { data: access }] = await Promise.all([
    loadAcademy(),
    db.from("academy_progress").select("user_id, course"),
    db.from("academy_access").select("plan, course, refunded_at"),
  ]);
  const learners = new Map<string, Set<string>>();
  for (const p of progress ?? []) learners.set(p.course, (learners.get(p.course) ?? new Set()).add(p.user_id));
  const pro = new Map<string, number>();
  for (const a of access ?? []) if (a.plan === "pro" && a.course && !a.refunded_at) pro.set(a.course, (pro.get(a.course) ?? 0) + 1);

  return (
    <section className="et-card">
      <div className="et-table-wrap">
        <table className="et-table">
          <thead>
            <tr>
              <th>Course</th>
              <th>Lessons</th>
              <th>Videos</th>
              <th>Learners</th>
              <th>Pro sold</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {courses.map((c) => {
              const videos = c.lessons.filter((l) => l.video).length;
              return (
                <tr key={c.slug}>
                  <td>
                    <Link href={`/admin/courses/${c.slug}`}>
                      <b>
                        {c.no}. {c.title}
                      </b>
                    </Link>
                    <small style={{ display: "block", color: "var(--a-muted)" }}>
                      /courses/{c.slug}{" "}
                      <a href={`/courses/${c.slug}`} target="_blank" rel="noopener noreferrer" aria-label="Open on the site">
                        <ExternalLink size={12} style={{ verticalAlign: "-1px" }} />
                      </a>
                    </small>
                  </td>
                  <td>{c.lessons.length}</td>
                  <td>{c.lessons.length ? `${videos} of ${c.lessons.length}` : "-"}</td>
                  <td>{learners.get(c.slug)?.size ?? 0}</td>
                  <td>{pro.get(c.slug) ?? 0}</td>
                  <td>
                    <span className={`et-status et-status-${isLive(c) ? "green" : "amber"}`}>{isLive(c) ? "Live" : c.soon ? "Coming soon" : "No lessons yet"}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="et-muted et-card-pad" style={{ margin: 0, fontSize: 13 }}>
        Pro {money(prices.pro)} per course · All-Access {money(prices.allAccessMonth)}/month or {money(prices.allAccessYear)}/year · Program {money(prices.program)}.{" "}
        <Link href="/admin/courses/settings">Change prices</Link>
      </p>
    </section>
  );
}
