import { Suspense } from "react";
import { BellRing, CreditCard, GraduationCap, PlayCircle, UserPlus } from "lucide-react";
import { Kpi } from "@/components/dash/ui";
import { requireAdmin } from "@/lib/admin";
import { isLive, money } from "@/lib/academy/catalog";
import { loadAcademy } from "@/lib/academy/content";

export const metadata = { title: "Academy numbers" };

// The numbers George needs to decide the next batch of courses (course handoff, "Tracking"): sign-ups by source,
// lesson 1 finished within 7 days, courses finished, Pro and All-Access purchases, and "Notify me" sign-ups.
export default function AcademyNumbers() {
  return (
    <div className="et-page">
      <div className="et-page-head">
        <div>
          <h1>Academy numbers</h1>
          <p className="et-muted">Free courses at /courses. Sign-up sources come from the UTM tags on each reel or ad link.</p>
        </div>
      </div>
      <Suspense fallback={<div className="et-skel" style={{ height: 520 }} />}>
        <Content />
      </Suspense>
    </div>
  );
}

type Row = { label: string; value: string | number };

function Table({ title, head, rows }: { title: string; head: [string, string]; rows: Row[] }) {
  return (
    <section className="et-card">
      <div className="et-card-head">
        <h2>{title}</h2>
      </div>
      {rows.length ? (
        <table className="et-table">
          <thead>
            <tr>
              <th>{head[0]}</th>
              <th style={{ textAlign: "right" }}>{head[1]}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label}>
                <td>{r.label}</td>
                <td style={{ textAlign: "right" }}>{r.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : (
        <p className="et-empty et-card-pad">Nothing yet.</p>
      )}
    </section>
  );
}

async function Content() {
  const { db } = await requireAdmin("courses");
  const ACADEMY_COURSES = (await loadAcademy()).courses;
  const [{ data: progress }, { data: access }, { data: waitlist }] = await Promise.all([
    db.from("academy_progress").select("user_id, course, lesson, completed_at"),
    db.from("academy_access").select("plan, course, interval, amount_minor, refunded_at, status, created_at"),
    db.from("waitlist").select("list"),
  ]);

  // Every account, with its first-touch UTM tags (saved at sign-up) and sign-up date.
  const users: { id: string; created: number; source: string }[] = [];
  for (let page = 1; page <= 20; page++) {
    const { data } = await db.auth.admin.listUsers({ page, perPage: 1000 });
    const list = data?.users ?? [];
    for (const u of list) {
      const utm = (u.user_metadata?.utm ?? null) as Record<string, string> | null;
      const source = utm ? [utm.utm_source, utm.utm_campaign, utm.utm_content].filter(Boolean).join(" / ") || "Tagged link" : "No tag (direct or search)";
      users.push({ id: u.id, created: new Date(u.created_at).getTime(), source });
    }
    if (list.length < 1000) break;
  }
  const byUser = new Map(users.map((u) => [u.id, u]));

  const learners = new Set((progress ?? []).map((p) => p.user_id));
  const week = 7 * 24 * 60 * 60 * 1000;
  const lesson1Fast = new Set(
    (progress ?? [])
      .filter((p) => p.lesson === 1)
      .filter((p) => {
        const u = byUser.get(p.user_id);
        return u && new Date(p.completed_at).getTime() - u.created <= week;
      })
      .map((p) => `${p.user_id}:${p.course}`),
  );

  const perCourse = ACADEMY_COURSES.filter(isLive).map((c) => {
    const rows = (progress ?? []).filter((p) => p.course === c.slug);
    const counts = new Map<string, number>();
    for (const r of rows) counts.set(r.user_id, (counts.get(r.user_id) ?? 0) + 1);
    const started = counts.size;
    const finished = [...counts.values()].filter((n) => n >= c.lessons.length).length;
    const fast = [...lesson1Fast].filter((k) => k.endsWith(`:${c.slug}`)).length;
    const pro = (access ?? []).filter((a) => a.plan === "pro" && a.course === c.slug && !a.refunded_at).length;
    return { c, started, finished, fast, pro };
  });

  const paid = (access ?? []).filter((a) => !a.refunded_at);
  const revenue = paid.reduce((n, a) => n + (a.amount_minor ?? 0), 0);
  const allAccess = paid.filter((a) => a.plan === "all_access");

  const sources = new Map<string, number>();
  for (const u of users) sources.set(u.source, (sources.get(u.source) ?? 0) + 1);
  const waits = new Map<string, number>();
  for (const w of waitlist ?? []) waits.set(w.list, (waits.get(w.list) ?? 0) + 1);
  const listName = (l: string) => {
    if (l === "book:tales") return "Tales Told by an Idiot";
    if (l === "program") return "Certificate / program";
    return ACADEMY_COURSES.find((c) => `course:${c.slug}` === l)?.title ?? l;
  };

  return (
    <>
      <div className="et-kpis">
        <Kpi label="Accounts" value={users.length} icon={UserPlus} />
        <Kpi label="Learners who finished a lesson" value={learners.size} icon={PlayCircle} />
        <Kpi label="Lesson 1 done within 7 days" value={lesson1Fast.size} icon={GraduationCap} />
        <Kpi label="Paid (Pro + All-Access)" value={`${paid.length} · ${money(revenue)}`} icon={CreditCard} />
        <Kpi label="Notify me sign-ups" value={(waitlist ?? []).length} icon={BellRing} />
      </div>

      <section className="et-card">
        <div className="et-card-head">
          <h2>Per course</h2>
        </div>
        <table className="et-table">
          <thead>
            <tr>
              <th>Course</th>
              <th style={{ textAlign: "right" }}>Started</th>
              <th style={{ textAlign: "right" }}>Lesson 1 in 7 days</th>
              <th style={{ textAlign: "right" }}>Finished</th>
              <th style={{ textAlign: "right" }}>Pro bought</th>
            </tr>
          </thead>
          <tbody>
            {perCourse.map(({ c, started, finished, fast, pro }) => (
              <tr key={c.slug}>
                <td>{c.title}</td>
                <td style={{ textAlign: "right" }}>{started}</td>
                <td style={{ textAlign: "right" }}>{fast}</td>
                <td style={{ textAlign: "right" }}>{finished}</td>
                <td style={{ textAlign: "right" }}>{pro}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="et-muted et-card-pad" style={{ fontSize: 13, margin: 0 }}>
          All-Access members: {allAccess.length} ({allAccess.filter((a) => a.interval === "year").length} yearly). Refunded purchases are left out.
        </p>
      </section>

      <div className="et-grid-2">
        <Table title="Sign-ups by source" head={["Source (utm_source / campaign / content)", "Accounts"]} rows={[...sources].sort((a, b) => b[1] - a[1]).map(([label, value]) => ({ label, value }))} />
        <Table title="Notify me / waitlists" head={["Waiting for", "Sign-ups"]} rows={[...waits].sort((a, b) => b[1] - a[1]).map(([l, value]) => ({ label: listName(l), value }))} />
      </div>
    </>
  );
}
