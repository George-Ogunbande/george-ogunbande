import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/database.types";

// A deleted account is restorable for this long, then erased for good.
export const PURGE_AFTER_DAYS = 30;

// Permanent erase. Payments keep their amounts; the buyer link becomes empty. An account that still owns courses is
// kept, because the courses would lose their owner.
export async function purgeAccount(db: SupabaseClient<Database>, id: string) {
  const { count } = await db.from("courses").select("id", { count: "exact", head: true }).eq("instructor_id", id);
  if (count) return false;
  const { error } = await db.auth.admin.deleteUser(id);
  return !error;
}

// Erases accounts deleted more than PURGE_AFTER_DAYS ago. Run by the daily scheduled job (api/cron/purge-users), not by
// page loads. Returns how many were erased.
export async function purgeExpiredUsers(db: SupabaseClient<Database>) {
  const cutoff = new Date(Date.now() - PURGE_AFTER_DAYS * 86_400_000).toISOString();
  const { data } = await db.from("profiles").select("id").not("deleted_at", "is", null).lt("deleted_at", cutoff).limit(200);
  let erased = 0;
  for (const p of data ?? []) if (await purgeAccount(db, p.id)) erased++;
  return erased;
}
