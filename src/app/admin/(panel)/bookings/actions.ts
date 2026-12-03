"use server";
import { refresh } from "next/cache";
import type { SupabaseClient } from "@supabase/supabase-js";
import { audit, requireAdmin } from "@/lib/admin";
import { BOOKING_STATUSES } from "@/lib/booking";
import type { FormState } from "@/lib/form-state";

// Save a booking's status and private notes from Admin > Bookings.
export async function updateBooking(_prev: FormState, fd: FormData): Promise<FormState> {
  const { admin, db } = await requireAdmin("bookings");
  const id = String(fd.get("id") ?? "");
  const status = BOOKING_STATUSES.find((s) => s === fd.get("status"));
  const notes = String(fd.get("notes") ?? "").trim().slice(0, 5000);
  if (!/^[0-9a-f-]{36}$/i.test(id)) return { error: "That booking could not be found." };
  if (!status) return { error: "Pick a status from the list." };

  // bookings isn't in the generated types yet (migration 0004), so this uses an untyped client.
  const { data, error } = await (db as unknown as SupabaseClient).from("bookings").update({ status, notes: notes || null }).eq("id", id).select("id");
  if (error) return { error: "Couldn't save. Please try again." };
  if (!data?.length) return { error: "That booking no longer exists." };
  await audit(admin.id, "booking.update", { type: "booking", id }, { status });
  refresh();
  return { ok: "Saved." };
}
