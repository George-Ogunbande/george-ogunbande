"use server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isUuid } from "@/lib/validate";
import type { FormState } from "@/lib/form-state";

// Confirmed with a button (not on page load), so mail scanners that open links can't unsubscribe people by accident.
export async function unsubscribeFromWorkshop(_prev: FormState, fd: FormData): Promise<FormState> {
  const id = String(fd.get("c") ?? "");
  if (!isUuid(id)) return { error: "This link isn't valid." };
  const { error } = await createAdminClient().from("workshop_contacts").update({ unsubscribed_at: new Date().toISOString() }).eq("id", id).is("unsubscribed_at", null);
  if (error) return { error: "Something went wrong. Please try again." };
  return { ok: "You're unsubscribed. You won't get any more workshop emails." };
}
