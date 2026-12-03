"use server";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { emailStaffNewMessage } from "@/lib/email/support-staff";
import { refresh } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentUser } from "@/lib/auth";
import { featureOn } from "@/lib/data/features";
import type { SendResult } from "@/components/chat/ChatThread";
import type { FormState } from "@/lib/form-state";
import { moderate } from "@/lib/moderation";
import { SUPPORT_TOPICS } from "@/lib/support-topics";

const str = (fd: FormData, key: string) => String(fd.get(key) ?? "").trim();

type DB = Awaited<ReturnType<typeof createClient>>;

// One support conversation at a time: while one is unresolved (waiting on us or on them), new questions go into it
// instead of opening another, so nothing gets lost across duplicate threads.
async function activeThread(supabase: DB, userId: string) {
  const { data } = await supabase
    .from("support_threads")
    .select("id, subject")
    .eq("user_id", userId)
    .in("status", ["open", "pending"])
    .order("last_message_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  return data;
}

// Adds a new question to the open conversation, labelled with its own subject when it's about something else.
async function addToThread(supabase: DB, userId: string, thread: { id: string; subject: string }, subject: string, body: string) {
  const text = subject && subject.toLowerCase() !== thread.subject.toLowerCase() ? `${subject}\n\n${body}` : body;
  const { data } = await supabase.from("support_messages").insert({ thread_id: thread.id, sender_id: userId, body: text }).select("id").single();
  return data?.id ?? null;
}

export async function startThread(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!(await featureOn("support_chats"))) return { error: "Chat support is not available right now." };
  const supabase = await createClient();
  const topic = SUPPORT_TOPICS.find((t) => t === fd.get("topic")) ?? "Something else";
  const typed = str(fd, "subject").slice(0, 100);
  const body = str(fd, "body").slice(0, 5000);
  if (typed.length < 3) return { error: "Add a short subject." };
  const subject = `${topic}: ${typed}`;
  if (!body) return { error: "Tell us how we can help." };
  const mod = await moderate("support_message", user.id, [subject, body]);
  if (mod.error) return { error: mod.error };

  const open = await activeThread(supabase, user.id);
  if (open) {
    const id = await addToThread(supabase, user.id, open, subject, body);
    if (!id) return { error: "Could not send your message. Please try again." };
    await mod.record(id);
    after(() => emailStaffNewMessage(open.id, user.name || user.email, subject, body));
    redirect(`/support/${open.id}`);
  }
  const { data: thread, error } = await supabase.from("support_threads").insert({ user_id: user.id, subject }).select("id").single();
  if (error || !thread) return { error: "Could not start the conversation." };
  await supabase.from("support_messages").insert({ thread_id: thread.id, sender_id: user.id, body });
  await mod.record(thread.id);
  after(() => emailStaffNewMessage(thread.id, user.name || user.email, subject, body));
  redirect(`/support/${thread.id}`);
}

export async function userReply(fd: FormData): Promise<SendResult> {
  const user = await getCurrentUser();
  const supabase = await createClient();
  const body = str(fd, "body").slice(0, 5000);
  const threadId = str(fd, "thread_id");
  if (!body) return { error: "Write a message first." };
  const mod = await moderate("support_message", user.id, [body]);
  if (mod.error) return { error: mod.error };
  const { data, error } = await supabase
    .from("support_messages")
    .insert({ thread_id: threadId, sender_id: user.id, body })
    .select("id, body, is_staff, created_at")
    .single();
  if (error || !data) return { error: "Could not send. This conversation may be closed." };
  await mod.record(data.id);
  after(() => emailStaffNewMessage(threadId, user.name || user.email, "Reply", body));
  refresh();
  return { message: data };
}

// Asked from the course player's Support tab: same as a new conversation, but stays on the lesson.
export async function askFromLesson(_prev: FormState, fd: FormData): Promise<FormState> {
  const user = await getCurrentUser();
  if (!(await featureOn("support_chats"))) return { error: "Chat support is not available right now." };
  const supabase = await createClient();
  const subject = str(fd, "subject").slice(0, 140);
  const body = str(fd, "body").slice(0, 5000);
  if (body.length < 5) return { error: "Tell us a little more so we can help." };
  const mod = await moderate("support_message", user.id, [subject, body]);
  if (mod.error) return { error: mod.error };
  const open = await activeThread(supabase, user.id);
  if (open) {
    const id = await addToThread(supabase, user.id, open, subject || "Question about a lesson", body);
    if (!id) return { error: "Could not send your message. Please try again." };
    await mod.record(id);
    after(() => emailStaffNewMessage(open.id, user.name || user.email, subject || "Question about a lesson", body));
    refresh();
    return { ok: "Added to your open support conversation. The team will reply there and by email." };
  }
  const { data: thread, error } = await supabase.from("support_threads").insert({ user_id: user.id, subject: subject || "Question about a lesson" }).select("id").single();
  if (error || !thread) return { error: "Could not send your message. Please try again." };
  await supabase.from("support_messages").insert({ thread_id: thread.id, sender_id: user.id, body });
  await mod.record(thread.id);
  after(() => emailStaffNewMessage(thread.id, user.name || user.email, subject || "Question about a lesson", body));
  refresh();
  return { ok: "Sent. The team will reply here and by email." };
}
