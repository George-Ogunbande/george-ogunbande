"use server";
import type { SupabaseClient } from "@supabase/supabase-js";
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
  // subscribers isn't in the generated types yet (migration 0003), so this uses an untyped client.
  const db = createAdminClient() as unknown as SupabaseClient;
  const { data: existing } = await db.from("subscribers").select("wants_updates").eq("email", email).maybeSingle();
  const { error } = await db
    .from("subscribers")
    .upsert({ email, first_name: firstName, wants_updates: updates || !!existing?.wants_updates, source: "free_chapter" }, { onConflict: "email" });
  if (error) return { error: "Something went wrong. Please try again." };
  return { ok: true, url: process.env.FREE_CHAPTER_URL || null };
}
