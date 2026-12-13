import { Suspense } from "react";
import { connection } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { formatDateTime } from "@/lib/format";
import { loadAcademy } from "@/lib/academy/content";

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

const SOURCE: Record<string, string> = { free_chapter: "Free chapter", footer: "Footer notes", client_engine: "Client Engine", scorecard: "Scorecard" };
const SYSTEM: Record<string, string> = { get_clients: "Get clients", follow_up: "Follow up", keep_clients: "Keep clients", ahead: "All solid" };
const WEEK_EVENTS = [
  ["scorecard_start", "Scorecard starts"],
  ["scorecard_result", "Completions (results shown)"],
  ["leak_audit_click", "Leak audit clicks"],
  ["leak_audit_booked", "Leak audits booked"],
] as const;

async function Body() {
  await connection();
  const { db } = await requireAdmin("users");
  const [{ data: subs }, { data: waits }, { data: feedback }, { courses }, { data: scores }, { data: weekEvents }] = await Promise.all([
    db.from("subscribers").select("email, first_name, wants_updates, source, created_at").order("created_at", { ascending: false }).limit(500),
    db.from("waitlist").select("email, list, created_at").order("created_at", { ascending: false }).limit(500),
    db.from("academy_feedback").select("id, user_id, course, lesson, body, created_at").order("created_at", { ascending: false }).limit(100),
    loadAcademy(),
    db
      .from("scorecard_results")
      .select("id, email, first_name, business_type, score, score_get, score_follow, score_keep, weakest, marketing_consent, utm, created_at")
      .not("weakest", "is", null)
      .order("created_at", { ascending: false })
      .limit(500),
    db
      .from("funnel_events")
      .select("event")
      .gte("created_at", new Date(Date.now() - 7 * 86_400_000).toISOString())
      .in("event", WEEK_EVENTS.map(([e]) => e))
      .limit(20000),
  ]);
  const week = new Map<string, number>();
  for (const e of weekEvents ?? []) week.set(e.event, (week.get(e.event) ?? 0) + 1);
  const results = scores ?? [];
  const avg = (pick: (r: (typeof results)[number]) => number | null) => {
    const v = results.map(pick).filter((n): n is number => typeof n === "number");
    return v.length ? (v.reduce((x, y) => x + y, 0) / v.length).toFixed(1) : null;
  };
  const weakCount = (k: string) => results.filter((r) => r.weakest === k).length;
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
          <h2>Client Engine: last 7 days</h2>
        </div>
        <div className="et-card-pad" style={{ display: "flex", flexWrap: "wrap", gap: 28 }}>
          {WEEK_EVENTS.map(([e, label]) => (
            <div key={e}>
              <div style={{ fontSize: 28, fontWeight: 700 }}>{week.get(e) ?? 0}</div>
              <div className="et-muted">{label}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="et-card">
        <div className="et-card-head">
          <h2>Scorecard results ({results.length})</h2>
        </div>
        <div className="et-card-pad">
          {results.length ? (
            <p style={{ margin: 0 }}>
              Average total <b>{avg((r) => r.score)}</b>/24 · Get clients {avg((r) => r.score_get)} · Follow up {avg((r) => r.score_follow)} · Keep clients{" "}
              {avg((r) => r.score_keep)} (each out of 8). Weakest system: Get clients {weakCount("get_clients")}, Follow up {weakCount("follow_up")}, Keep clients{" "}
              {weakCount("keep_clients")}, all solid {weakCount("ahead")}.
            </p>
          ) : (
            <p className="et-muted" style={{ margin: 0 }}>
              No one has finished the scorecard yet.
            </p>
          )}
        </div>
        {results.length > 0 && (
          <div className="et-table-wrap">
            <table className="et-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Business</th>
                  <th>Get / Follow / Keep</th>
                  <th>Total</th>
                  <th>Weakest</th>
                  <th>Emails OK</th>
                  <th>Source</th>
                  <th>When</th>
                </tr>
              </thead>
              <tbody>
                {results.slice(0, 200).map((r) => (
                  <tr key={r.id}>
                    <td>{r.first_name ?? ""}</td>
                    <td>{r.email ?? ""}</td>
                    <td>{r.business_type ?? ""}</td>
                    <td>
                      {r.score_get} / {r.score_follow} / {r.score_keep}
                    </td>
                    <td>{r.score}/24</td>
                    <td>{SYSTEM[r.weakest ?? ""] ?? r.weakest}</td>
                    <td>{r.marketing_consent ? "Yes" : "No"}</td>
                    <td>{(r.utm as { utm_source?: string } | null)?.utm_source ?? ""}</td>
                    <td>{formatDateTime(r.created_at)}</td>
                  </tr>
                ))}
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
