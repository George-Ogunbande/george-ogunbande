import { Suspense } from "react";
import { connection } from "next/server";
import { requireAdmin } from "@/lib/admin";
import { formatDateTime } from "@/lib/format";
import { createClient } from "@supabase/supabase-js";

export const metadata = { title: "Client Engine leads" };

// Owner view of the six-screen funnel: Scorecard registrations (with saved progress and reminder state) and
// Breakthrough / Accelerator applications. Staff only; the tables have no public access.
export default function ClientEngineLeads() {
  return (
    <div className="et-page">
      <div className="et-page-head">
        <div>
          <h1>Client Engine</h1>
          <p className="et-muted">Scorecard registrations, saved progress, reminders and applications.</p>
        </div>
      </div>
      <Suspense fallback={<div className="et-skel" style={{ height: 480 }} />}>
        <Body />
      </Suspense>
    </div>
  );
}

type Req = { id: string; received: string; kind: string; name: string | null; email: string | null; source: string | null; status: string; details: Record<string, unknown> };
type Att = { id: string; answers: string; finished: number | null; stopped: number | null; remind: boolean; enabled: boolean; recovered: boolean; updated: number };
type Dis = { lead: string; event: string; state: string };

const KIND: Record<string, string> = { registration: "Scorecard", "apply-free": "Breakthrough (free)", apply: "Accelerator", save: "Saved result", waitlist: "Waitlist", vip: "VIP" };

async function Body() {
  await connection();
  await requireAdmin("users");
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
  const [{ data: reqs }, { data: atts }, { data: dis }] = await Promise.all([
    db.from("ce_requests").select("*").order("received", { ascending: false }).limit(1000),
    db.from("ce_attempts").select("id, answers, finished, stopped, remind, enabled, recovered, updated").order("created", { ascending: false }).limit(1000),
    db.from("ce_dispatch").select("lead, event, state").limit(5000),
  ]);
  const att = new Map(((atts ?? []) as Att[]).map((a) => [a.id, a]));
  const sent = new Map<string, string[]>();
  for (const d of (dis ?? []) as Dis[]) sent.set(d.lead, [...(sent.get(d.lead) ?? []), `${d.event}: ${d.state}`]);
  const rows = (reqs ?? []) as Req[];
  const regs = rows.filter((r) => r.kind === "registration");
  const apps = rows.filter((r) => r.kind !== "registration");
  const done = regs.filter((r) => att.get(r.id)?.finished).length;

  return (
    <div style={{ display: "grid", gap: 20 }}>
      <section className="et-card">
        <div className="et-card-pad" style={{ display: "flex", flexWrap: "wrap", gap: 28 }}>
          {[
            [regs.length, "Registrations"],
            [done, "Completed scorecards"],
            [regs.length - done, "Incomplete"],
            [apps.length, "Applications and saves"],
          ].map(([n, l]) => (
            <div key={l}>
              <div style={{ fontSize: 28, fontWeight: 700 }}>{n}</div>
              <div className="et-muted">{l}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="et-card">
        <div className="et-card-head">
          <h2>Scorecard registrations ({regs.length})</h2>
        </div>
        <div className="et-table-wrap">
          <table className="et-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Progress</th>
                <th>Scores (get / follow / keep)</th>
                <th>Reminders</th>
                <th>Source</th>
                <th>Registered</th>
              </tr>
            </thead>
            <tbody>
              {regs.map((r) => {
                const a = att.get(r.id);
                const n = a ? (JSON.parse(a.answers) as number[]).length : 0;
                const scores = r.details.scores as number[] | undefined;
                const rem = !a?.remind ? "Not requested" : a.stopped ? "Stopped" : a.finished ? "Cancelled (finished)" : a.enabled ? "Scheduled" : "Requested, sending off";
                return (
                  <tr key={r.id}>
                    <td>{r.name}</td>
                    <td>{r.email}</td>
                    <td>{a?.finished ? "Finished" : `${n} / 12`}{a?.recovered ? " (came back)" : ""}</td>
                    <td>{scores ? scores.join(" / ") : ""}</td>
                    <td title={(sent.get(r.id) ?? []).join("\n")}>{rem}</td>
                    <td>{r.source}</td>
                    <td>{formatDateTime(r.received)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <section className="et-card">
        <div className="et-card-head">
          <h2>Applications and saved results ({apps.length})</h2>
        </div>
        <div className="et-table-wrap">
          <table className="et-table">
            <thead>
              <tr>
                <th>Form</th>
                <th>Name</th>
                <th>Email</th>
                <th>Business</th>
                <th>Status</th>
                <th>Fit score</th>
                <th>Tips opt-in</th>
                <th>Goal</th>
                <th>When</th>
              </tr>
            </thead>
            <tbody>
              {apps.map((r) => {
                const d = r.details as Record<string, string | boolean | { score: number } | null>;
                const res = d.result as { score: number } | null;
                return (
                  <tr key={r.id}>
                    <td>{KIND[r.kind] ?? r.kind}</td>
                    <td>{r.name}</td>
                    <td>{r.email}</td>
                    <td>{String(d.type ?? "")}</td>
                    <td>{r.status}</td>
                    <td>{res ? res.score : ""}</td>
                    <td>{d.mail ? "Yes" : "No"}</td>
                    <td style={{ maxWidth: 360, whiteSpace: "normal" }}>{String(d.goal ?? "")}</td>
                    <td>{formatDateTime(r.received)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
