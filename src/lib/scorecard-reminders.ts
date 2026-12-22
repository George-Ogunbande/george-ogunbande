import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { render } from "@/lib/email/layout";
import { sendEmail, siteUrl } from "@/lib/email/send";
import { QUESTION_COUNT } from "@/lib/scorecard";

// Up to three reminders for a started, unfinished scorecard: 1, 24 and 72 hours after registration. Only for
// visitors who ticked the reminders box; stops once they finish, unsubscribe or the 30-day link expires.
const AFTER_HOURS = [1, 24, 72];

type Row = { id: string; token: string; first_name: string; email: string; answers: (number | null)[]; reminders_sent: number; created_at: string };

function copy(n: number, answered: number) {
  const left = QUESTION_COUNT - answered;
  if (n === 0)
    return {
      subject: "Your Client Engine Scorecard is saved",
      preheader: "Pick up where you left off. It takes about two minutes.",
      heading: "Pick up where you left off",
      text: answered ? `You’ve answered ${answered} of ${QUESTION_COUNT} questions. Your answers are saved, so you can carry on from question ${answered + 1}.` : "Your scorecard is saved and ready when you are. It takes about two minutes.",
    };
  if (n === 1)
    return {
      subject: left === 1 ? "One question left on your scorecard" : `${left} questions left on your scorecard`,
      preheader: "See which part of your client process needs attention first.",
      heading: "See where clients slip away",
      text: "When you finish, you’ll see your score out of 100, three separate scores and the one habit worth examining first.",
    };
  return {
    subject: "Last reminder: your Client Engine Scorecard",
    preheader: "This is the last reminder we’ll send.",
    heading: "Your results are a few answers away",
    text: "This is the last reminder we’ll send about this assessment. Your private link keeps working for 30 days from when you started.",
  };
}

export async function sendScorecardReminders() {
  const db = createAdminClient();
  const now = Date.now();
  const { data } = await (db.from("scorecard_progress" as never) as unknown as ReturnType<typeof db.from>)
    .select("id, token, first_name, email, answers, reminders_sent, created_at")
    .eq("remind", true)
    .is("completed_at", null)
    .is("unsubscribed_at", null)
    .lt("reminders_sent", AFTER_HOURS.length)
    .gt("expires_at", new Date(now).toISOString())
    .lt("created_at", new Date(now - AFTER_HOURS[0] * 3600_000).toISOString())
    .limit(200);
  let sent = 0;
  for (const r of (data ?? []) as unknown as Row[]) {
    const n = r.reminders_sent;
    if (now - new Date(r.created_at).getTime() < AFTER_HOURS[n] * 3600_000) continue;
    // Claim this reminder first so an overlapping run can't send it twice.
    const { data: claimed } = await (db.from("scorecard_progress" as never) as unknown as ReturnType<typeof db.from>)
      .update({ reminders_sent: n + 1, last_reminder_at: new Date().toISOString() } as never)
      .eq("id", r.id)
      .eq("reminders_sent", n)
      .select("id");
    if (!claimed?.length) continue;
    const answered = Array.isArray(r.answers) ? r.answers.filter((a) => a !== null).length : 0;
    const c = copy(n, answered);
    const site = siteUrl();
    const unsub = `${site}/scorecard/unsubscribe?t=${r.token}`;
    const mail = render({
      preheader: c.preheader,
      banner: "announcement",
      heading: c.heading,
      greeting: r.first_name,
      blocks: [{ p: c.text }, { p: `Don’t want reminders? Unsubscribe: ${unsub}` }],
      cta: { label: answered ? "Finish my scorecard" : "Start my scorecard", url: `${site}/scorecard/start?resume=${r.token}` },
      reason: "You are receiving this because you asked for reminders when you started the Client Engine Scorecard.",
    });
    const res = await sendEmail({
      to: r.email,
      kind: "scorecard_reminder",
      ref: r.token,
      subject: c.subject,
      ...mail,
      headers: { "List-Unsubscribe": `<${site}/api/scorecard/unsubscribe?t=${r.token}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" },
    });
    if (res.ok) sent++;
  }
  return sent;
}
