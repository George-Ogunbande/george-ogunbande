"use server";
import { cookies } from "next/headers";
import { grantConsent } from "@/lib/brevo/record";
import { createAdminClient } from "@/lib/supabase/admin";
import { getAcademy } from "@/lib/academy/content";

export type WaitlistState = { ok?: boolean; error?: string } | null;

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

// The lists a form may join. Anything else is refused, so the hidden field can't be used to invent lists.
const lists = async () => new Set(["book:tales", "program", ...(await getAcademy()).courses.map((c) => `course:${c.slug}`)]);

// "Notify me" / "Join the waitlist": one row per email and list, with the visitor's first-touch UTM tags so George
// can see which reel brought them. Joining twice is not an error. Updates by email only if the box was ticked.
export async function joinWaitlist(_prev: WaitlistState, fd: FormData): Promise<WaitlistState> {
  if (String(fd.get("company") ?? "")) return { ok: true };
  const email = String(fd.get("email") ?? "").trim().toLowerCase().slice(0, 200);
  const firstName = String(fd.get("first_name") ?? "").trim().slice(0, 60) || null;
  const list = String(fd.get("list") ?? "");
  const updates = fd.get("updates") === "on";
  if (!(await lists()).has(list)) return { error: "Something went wrong. Please refresh the page and try again." };
  if (!EMAIL.test(email)) return { error: "Please enter a valid email address." };

  let utm: Record<string, string> | null = null;
  try {
    const raw = (await cookies()).get("gx_utm")?.value;
    if (raw) utm = JSON.parse(decodeURIComponent(raw));
  } catch {
    utm = null;
  }

  const db = createAdminClient();
  const { error } = await db.from("waitlist").upsert({ email, first_name: firstName, list, utm }, { onConflict: "email,list", ignoreDuplicates: true });
  if (error) return { error: "Something went wrong. Please try again." };
  if (updates) {
    const { data: existing } = await db.from("subscribers").select("id").eq("email", email).maybeSingle();
    if (existing) await db.from("subscribers").update({ wants_updates: true }).eq("id", existing.id);
    else await db.from("subscribers").insert({ email, first_name: firstName, wants_updates: true, source: list });
    if (!(await grantConsent({ email, firstName, wording: "waitlist-2026-12", source: `waitlist:${list}`.slice(0, 100) }))) return { error: "Something went wrong. Please try again." };
  }
  return { ok: true };
}
