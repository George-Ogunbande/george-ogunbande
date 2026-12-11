"use server";
import { createClient } from "@/lib/supabase/server";
import { sessionUser } from "@/lib/supabase/session";
import { getCourse } from "@/lib/academy/content";
import { getAccess } from "@/lib/academy/server";
import { sendEmail } from "@/lib/email/send";
import { esc } from "@/lib/email/layout";
import { getPlatformSettings } from "@/lib/platform";

// Marks a lesson finished (or not). Row security keeps each learner to their own progress.
export async function setLessonDone(course: string, lesson: number, done: boolean) {
  const c = await getCourse(course);
  if (!c || !Number.isInteger(lesson) || lesson < 1 || lesson > c.lessons.length) return { error: "Unknown lesson." };
  const supabase = await createClient();
  const user = await sessionUser(supabase);
  if (!user) return { error: "Please sign in." };
  const { error } = done
    ? await supabase.from("academy_progress").upsert({ user_id: user.id, course, lesson }, { onConflict: "user_id,course,lesson", ignoreDuplicates: true })
    : await supabase.from("academy_progress").delete().eq("user_id", user.id).eq("course", course).eq("lesson", lesson);
  return error ? { error: "Couldn't save your progress. Please try again." } : { ok: true };
}

export type FeedbackState = { ok?: boolean; error?: string } | null;

// Pro learners send their work to George for feedback. Saved, then emailed to the inbox so he can reply directly.
export async function sendForFeedback(_prev: FeedbackState, fd: FormData): Promise<FeedbackState> {
  const course = String(fd.get("course") ?? "");
  const lesson = Number(fd.get("lesson") ?? 0) || null;
  const body = String(fd.get("body") ?? "").trim().slice(0, 8000);
  const c = await getCourse(course);
  if (!c) return { error: "Unknown course." };
  if (body.length < 10) return { error: "Please paste the work you'd like feedback on." };
  const supabase = await createClient();
  const user = await sessionUser(supabase);
  if (!user) return { error: "Please sign in." };
  const access = await getAccess(user.id);
  if (!access.pro.has(course)) return { error: "Feedback from George comes with Pro." };

  const { createAdminClient } = await import("@/lib/supabase/admin");
  const { error } = await createAdminClient().from("academy_feedback").insert({ user_id: user.id, course, lesson, body });
  if (error) return { error: "Couldn't send it just now. Please try again." };

  const to = (await getPlatformSettings()).supportEmail || process.env.CONTACT_INBOX;
  if (to) {
    await sendEmail({
      to,
      replyTo: user.email,
      kind: "academy_feedback",
      ref: user.email,
      subject: `[Pro feedback] ${c.title}${lesson ? `, lesson ${lesson}` : ""}`,
      html: `<div style="font-family:system-ui,sans-serif;font-size:15px;line-height:1.6"><p><b>${esc(user.email)}</b> sent work for feedback on <b>${esc(c.title)}</b>${lesson ? `, lesson ${lesson}` : ""}.</p><p style="white-space:pre-wrap;padding:16px;border:1px solid #e4e2dc">${esc(body)}</p><p style="color:#5f686c;font-size:13px">Reply to this email to answer them directly.</p></div>`,
      text: `${user.email} sent work for feedback on ${c.title}${lesson ? `, lesson ${lesson}` : ""}.\n\n${body}`,
    });
  }
  return { ok: true };
}
