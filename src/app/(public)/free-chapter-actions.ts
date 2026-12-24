"use server";
import { grantConsent } from "@/lib/brevo/record";
import { createAdminClient } from "@/lib/supabase/admin";

export type ChapterState = { ok?: boolean; error?: string; url?: string | null } | null;

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

// "Read the free chapter" on the home page: saves the request (and the updates opt-in, only if ticked), then hands
// back the chapter link. The link is FREE_CHAPTER_URL in the environment; without it, George sends it by email.
export async function requestChapter(_prev: ChapterState, fd: FormData): Promise<ChapterState> {
  // Bots fill every field; people never see this one.
  if (String(fd.get("company") ?? "")) return { ok: true, url: null };
  const email = String(fd.get("email") ?? "").trim().toLowerCase().slice(0, 200);
  const firstName = String(fd.get("first_name") ?? "").trim().slice(0, 60) || null;
  const updates = fd.get("updates") === "on";
  if (!EMAIL.test(email)) return { error: "Please enter a valid email address." };
  const db = createAdminClient();
  const { data: existing } = await db.from("subscribers").select("wants_updates").eq("email", email).maybeSingle();
  const { error } = await db
    .from("subscribers")
    .upsert({ email, first_name: firstName, wants_updates: updates || !!existing?.wants_updates, source: "free_chapter" }, { onConflict: "email" });
  if (error) return { error: "Something went wrong. Please try again." };
  if (updates && !(await grantConsent({ email, firstName, wording: "chapter-2026-12", source: "free_chapter" }))) return { error: "Something went wrong. Please try again." };
  return { ok: true, url: process.env.FREE_CHAPTER_URL || null };
}

export type UpdatesState = { ok?: boolean; error?: string } | null;

// Footer "Get George's notes" signup: opts the email in to updates. An existing subscriber keeps their first name
// and original source; only the updates flag is switched on.
export async function subscribeUpdates(_prev: UpdatesState, fd: FormData): Promise<UpdatesState> {
  if (String(fd.get("company") ?? "")) return { ok: true };
  const email = String(fd.get("email") ?? "").trim().toLowerCase().slice(0, 200);
  if (!EMAIL.test(email)) return { error: "Please enter a valid email address." };
  const db = createAdminClient();
  const { data: existing } = await db.from("subscribers").select("id").eq("email", email).maybeSingle();
  const { error } = existing
    ? await db.from("subscribers").update({ wants_updates: true }).eq("id", existing.id)
    : await db.from("subscribers").insert({ email, wants_updates: true, source: "footer" });
  if (error || !(await grantConsent({ email, wording: "footer-2026-12", source: "footer" }))) return { error: "Something went wrong. Please try again." };
  return { ok: true };
}

// "Already reading?" on the Small Money Big Brand page: George's reader notes, separate from every other list.
export async function subscribeReader(_prev: UpdatesState, fd: FormData): Promise<UpdatesState> {
  if (String(fd.get("company") ?? "")) return { ok: true };
  const email = String(fd.get("email") ?? "").trim().toLowerCase().slice(0, 200);
  const firstName = String(fd.get("first_name") ?? "").trim().slice(0, 60) || null;
  if (!EMAIL.test(email)) return { error: "Please enter a valid email address." };
  if (fd.get("reader") !== "on") return { error: "Please tick the box so George can email you." };
  return (await grantConsent({ email, firstName, wording: "reader-2026-12", source: "book_page" })) ? { ok: true } : { error: "Something went wrong. Please try again." };
}
