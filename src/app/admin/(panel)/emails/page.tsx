import { Suspense } from "react";
import Link from "next/link";
import { ActionForm, SubmitButton } from "@/components/dash/ActionForm";
import { requireAdmin } from "@/lib/admin";
import { holdReason } from "@/lib/brevo/config";
import { emailFromAddress } from "@/lib/email/send";
import { formatDateTime } from "@/lib/format";
import { PageHead } from "@/components/dash/ui";
import { sendTestEmail } from "./actions";
import { syncAuthEmails } from "./templates/actions";

export const metadata = { title: "Emails" };

const KINDS: Record<string, string> = {
  welcome: "Welcome",
  enrolled: "Enrolled",
  certificate: "Certificate",
  support_reply: "Support reply",
  review_reply: "Review reply",
  announcement: "Announcement",
  receipt: "Receipt",
  checkout_reminder: "Checkout reminder",
  guest_access: "Guest login details",
  support_resolved: "Support resolved",
  test: "Test",
  application_alert: "Application alert",
  scorecard_link: "Scorecard link",
};

// How far an email got, from Brevo's delivery events when there are any.
const DELIVERY: Record<string, string> = { accepted: "sent", deferred: "delayed", delivered: "delivered", soft_bounce: "bounced for now", bounced: "bounced", blocked: "blocked", spam: "marked as spam", failed: "failed" };
type Stage = { status: string; delivery: string | null; opened_at: string | null; clicked_at: string | null };
const stageOf = (r: Stage) => (r.delivery === "spam" ? DELIVERY.spam : r.clicked_at ? "clicked" : r.opened_at ? "opened" : r.delivery ? (DELIVERY[r.delivery] ?? r.delivery) : r.status);
const isFine = (r: Stage) => r.status === "sent" && !["soft_bounce", "bounced", "blocked", "spam", "failed"].includes(r.delivery ?? "");

const daysAgo = (n: number) => new Date(Date.now() - n * 86_400_000).toISOString();

export default function EmailsPage() {
  return (
    <div className="et-page">
      <PageHead title="Emails" sub="What the app sends to learners, and whether it got there.">
        <Link href="/admin/emails/templates" className="et-btn et-btn-ghost">
          View all templates
        </Link>
      </PageHead>
      <Suspense fallback={<div className="et-skel" style={{ height: 420 }} />}>
        <Emails />
      </Suspense>
    </div>
  );
}

async function Emails() {
  const { admin, db } = await requireAdmin("emails");
  const since = daysAgo(30);
  const [{ data: rows }, { count: sent }, { count: failed }, { count: arrived }, { count: opened }, { count: bounced }] = await Promise.all([
    db.from("email_log").select("id, to_email, kind, subject, status, error, delivery, opened_at, clicked_at, created_at").order("created_at", { ascending: false }).limit(60),
    db.from("email_log").select("id", { count: "exact", head: true }).eq("status", "sent").gte("created_at", since),
    db.from("email_log").select("id", { count: "exact", head: true }).eq("status", "failed").gte("created_at", since),
    db.from("email_log").select("id", { count: "exact", head: true }).in("delivery", ["delivered", "spam"]).gte("created_at", since),
    db.from("email_log").select("id", { count: "exact", head: true }).not("opened_at", "is", null).gte("created_at", since),
    db.from("email_log").select("id", { count: "exact", head: true }).in("delivery", ["bounced", "blocked", "failed", "spam"]).gte("created_at", since),
  ]);
  const held = holdReason();
  const ready = !held;

  return (
    <>
      <section className="et-card">
        <div className="et-card-head">
          <h2>Sending</h2>
          <span className={`et-tag${ready ? "" : " is-warn"}`}>{ready ? "Sending through Brevo" : "On hold"}</span>
        </div>
        <dl className="et-kv et-card-pad">
          <dt>From</dt>
          <dd>{emailFromAddress()}</dd>
          <dt>Last 30 days</dt>
          <dd>
            {sent ?? 0} sent · {arrived ?? 0} delivered · {opened ?? 0} opened · {bounced ?? 0} bounced or blocked · {failed ?? 0} failed
          </dd>
          <dt>Sends automatically</dt>
          <dd>Welcome, enrolment, certificates, receipts, checkout reminders, support replies, review replies and announcements. Learners can turn off support replies and course updates in their settings.</dd>
        </dl>
        {!ready && (
          <p className="et-flash et-flash-warn" style={{ margin: "0 20px 20px" }}>
            {held}. Set BREVO_KEY and EMAIL_DELIVERY=on in Vercel once George approves, then redeploy. Until then emails are logged below as skipped.
          </p>
        )}
        <div className="et-card-pad et-inline">
          <ActionForm action={sendTestEmail} toast>
            <SubmitButton pendingLabel="Sending…">Send a test email to {admin.email}</SubmitButton>
          </ActionForm>
          <ActionForm action={syncAuthEmails} toast>
            <SubmitButton className="et-btn et-btn-ghost" pendingLabel="Updating…">
              Update sign-in emails in Supabase
            </SubmitButton>
          </ActionForm>
        </div>
      </section>

      <section className="et-card">
        <div className="et-card-head">
          <h2>Recent emails</h2>
          <span className="et-muted" style={{ fontSize: 12.5 }}>
            Last 60 · kept for 6 months
          </span>
        </div>
        {rows?.length ? (
          <div className="et-table-wrap">
            <table className="et-table">
              <thead>
                <tr>
                  <th>When</th>
                  <th>To</th>
                  <th>Type</th>
                  <th>Subject</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td style={{ whiteSpace: "nowrap" }}>{formatDateTime(r.created_at)}</td>
                    <td>{r.to_email}</td>
                    <td>{KINDS[r.kind] ?? r.kind}</td>
                    <td>{r.subject}</td>
                    <td title={r.error ?? undefined}>
                      <span className={`et-tag${isFine(r) ? "" : " is-warn"}`}>{stageOf(r)}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="et-card-pad et-muted">No emails yet.</p>
        )}
      </section>
    </>
  );
}
