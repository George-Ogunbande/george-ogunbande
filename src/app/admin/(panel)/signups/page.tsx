import { Suspense } from "react";
import { connection } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { formatDateTime } from "@/lib/format";
import { loadAcademy } from "@/lib/academy/content";
import { pageContent } from "@/lib/site-content/server";

export const metadata = { title: "Sign-ups" };

// Everyone who left an email on the site outside of buying: the free chapter and newsletter, Notify me and
// waitlists, and work sent by Pro learners for George's feedback.
export default function Signups() {
  return (
    <div className="et-page">
      <div className="et-page-head">
        <div>
          <h1>Sign-ups</h1>
          <p className="et-muted">Newsletter and free chapter, Notify me and waitlists, Pro feedback requests and scorecard results.</p>
        </div>
      </div>
      <Suspense fallback={<div className="et-skel" style={{ height: 480 }} />}>
        <Body />
      </Suspense>
    </div>
  );
}

const SOURCE: Record<string, string> = { free_chapter: "Free chapter", footer: "Footer notes", client_engine: "Workshop" };

async function Body() {
  await connection();
  const { db } = await requireAdmin("users");
  const [{ data: subs }, { data: waits }, { data: feedback }, { courses }, { data: scores }, areaNames] = await Promise.all([
    db.from("subscribers").select("email, first_name, wants_updates, source, created_at").order("created_at", { ascending: false }).limit(500),
    db.from("waitlist").select("email, list, created_at").order("created_at", { ascending: false }).limit(500),
    db.from("academy_feedback").select("id, user_id, course, lesson, body, created_at").order("created_at", { ascending: false }).limit(100),
    loadAcademy(),
    db.from("scorecard_results").select("id, score, band, answers, created_at").order("created_at", { ascending: false }).limit(500),
    pageContent("scorecard").then((c) => c.l("areas")),
  ]);
  const results = scores ?? [];
  const areaAvg = [0, 1, 2, 3, 4].map((i) => {
    const vals = results.map((r) => ((r.answers as { areas?: number[] })?.areas ?? [])[i]).filter((v): v is number => typeof v === "number");
    return vals.length ? vals.reduce((a, b) => a + b, 0) / vals.length : null;
  });
  const avg = results.length ? results.reduce((n, r) => n + r.score, 0) / results.length : null;
  const BAND: Record<string, string> = { strong: "Strong", solid: "Solid base", weak: "Leaking" };
  const listName = (l: string) =>
    l === "book:tales" ? "Tales Told by an Idiot" : l === "program" ? "Certificate / program" : (courses.find((c) => `course:${c.slug}` === l)?.title ?? l);
  const courseName = (slug: string) => courses.find((c) => c.slug === slug)?.title ?? slug;

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <section className="et-card">
        <div className="et-card-head">
          <h2>Newsletter and free chapter ({subs?.length ?? 0})</h2>
        </div>
        <div className="et-table-wrap">
          <table className="et-table">
            <thead>
              <tr>
                <th>Email</th>
                <th>Name</th>
                <th>From</th>
                <th>Emails OK</th>
                <th>When</th>
              </tr>
            </thead>
            <tbody>
              {(subs ?? []).map((s) => (
                <tr key={s.email}>
                  <td>{s.email}</td>
                  <td>{s.first_name ?? ""}</td>
                  <td>{SOURCE[s.source ?? ""] ?? s.source ?? ""}</td>
                  <td>{s.wants_updates ? "Yes" : "No"}</td>
                  <td>{formatDateTime(s.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="et-card">
        <div className="et-card-head">
          <h2>Notify me and waitlists ({waits?.length ?? 0})</h2>
        </div>
        <div className="et-table-wrap">
          <table className="et-table">
            <thead>
              <tr>
                <th>Email</th>
                <th>Waiting for</th>
                <th>When</th>
              </tr>
            </thead>
            <tbody>
              {(waits ?? []).map((w) => (
                <tr key={`${w.email}-${w.list}`}>
                  <td>{w.email}</td>
                  <td>{listName(w.list)}</td>
                  <td>{formatDateTime(w.created_at)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="et-card">
        <div className="et-card-head">
          <h2>Scorecard results ({results.length})</h2>
        </div>
        <div className="et-card-pad">
          {results.length ? (
            <p style={{ margin: 0 }}>
              Average score <b>{avg?.toFixed(1)}</b>. Average by area:{" "}
              {areaAvg
                .map((v, i) => (v === null ? null : `${areaNames[i] ?? `Course ${i + 1}`} ${v.toFixed(1)}`))
                .filter(Boolean)
                .join(" · ")}
              . The lowest area is the course most visitors need first.
            </p>
          ) : (
            <p className="et-muted" style={{ margin: 0 }}>
              No one has finished the scorecard yet. Results are saved without names or emails.
            </p>
          )}
        </div>
        {results.length > 0 && (
          <div className="et-table-wrap">
            <table className="et-table">
              <thead>
                <tr>
                  <th>Score</th>
                  <th>Result</th>
                  <th>Weakest area</th>
                  <th>When</th>
                </tr>
              </thead>
              <tbody>
                {results.slice(0, 100).map((r) => {
                  const areas = (r.answers as { areas?: number[] })?.areas ?? [];
                  const low = areas.length ? areas.indexOf(Math.min(...areas)) : -1;
                  return (
                    <tr key={r.id}>
                      <td>{r.score}</td>
                      <td>{BAND[r.band] ?? r.band}</td>
                      <td>{low >= 0 ? (areaNames[low] ?? `Course ${low + 1}`) : ""}</td>
                      <td>{formatDateTime(r.created_at)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="et-card">
        <div className="et-card-head">
          <h2>Pro feedback requests ({feedback?.length ?? 0})</h2>
        </div>
        {(feedback ?? []).length ? (
          <ul className="et-card-pad" style={{ display: "grid", gap: 14, listStyle: "none", margin: 0 }}>
            {(feedback ?? []).map((f) => (
              <li key={f.id}>
                <a href={`/admin/users/${f.user_id}`}>Learner</a> · {courseName(f.course)}
                {f.lesson ? `, lesson ${f.lesson}` : ""} · <span className="et-muted">{formatDateTime(f.created_at)}</span>
                <p style={{ whiteSpace: "pre-wrap", margin: "6px 0 0" }}>{f.body}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="et-empty et-card-pad">None yet. Each one is also emailed to you so you can reply.</p>
        )}
      </section>
    </div>
  );
}
