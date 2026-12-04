"use server";
import { refresh } from "next/cache";
import { audit, requireAdmin } from "@/lib/admin";
import { MAX_PRICE_MINOR, isUuid, text, wholeNumber } from "@/lib/validate";
import { nairaToMinor } from "@/lib/format";
import { paystackReady } from "@/lib/paystack";
import type { FormState } from "@/lib/form-state";

// Create (no id) or update a session type.
export async function saveSessionType(_prev: FormState, fd: FormData): Promise<FormState> {
  const { admin, db } = await requireAdmin("scheduling");
  const id = text(fd.get("id"), 40);
  if (id && !isUuid(id)) return { error: "That session could not be found." };
  const title = text(fd.get("title"), 80);
  const description = text(fd.get("description"), 600);
  const note = text(fd.get("location_note"), 200);
  let link = text(fd.get("meeting_link"), 500);
  const minutes = wholeNumber(fd.get("duration_minutes"), 10, 240);
  const buffer = wholeNumber(fd.get("buffer_minutes") || "0", 0, 120);
  const position = wholeNumber(fd.get("position") || "0", 0, 999);
  const priceText = text(fd.get("price"), 12);
  const price = priceText && !/^\d+(\.\d{1,2})?$/.test(priceText.replace(/,/g, "")) ? null : nairaToMinor(priceText || "0");

  if (title.length < 2) return { error: "Give the session a name." };
  if (minutes === null) return { error: "Length is a whole number of minutes, from 10 to 240." };
  if (buffer === null) return { error: "The gap after a call is a whole number of minutes, up to 120." };
  if (position === null) return { error: "Order is a whole number from 0 to 999." };
  if (price === null) return { error: "Enter the price in naira, such as 20000, or 0 for a free call." };
  if (price > 0 && price < 50_000) return { error: "A paid call must cost at least ₦500. Use 0 for a free call." };
  if (price > MAX_PRICE_MINOR) return { error: "The price can be at most ₦5,000,000." };
  if (price > 0 && !paystackReady()) return { error: "Paid calls need Paystack. Add PAYSTACK_SECRET_KEY first." };
  if (link) {
    try {
      const url = new URL(link);
      if (url.protocol !== "https:") throw new Error("not https");
      link = url.href; // normalised: no stray line breaks or spaces
    } catch {
      return { error: "The meeting link has to be a full https:// link, such as a Google Meet or Zoom address." };
    }
  }

  const row = { title, description: description || null, price_minor: price, currency: "NGN", duration_minutes: minutes, buffer_minutes: buffer, meeting_link: link || null, location_note: note || null, position, active: fd.get("active") === "on" };
  if (id) {
    const { data, error } = await db.from("session_types").update(row).eq("id", id).select("id");
    if (error) return { error: "Couldn't save the session." };
    if (!data?.length) return { error: "That session no longer exists." };
  } else {
    const { error } = await db.from("session_types").insert(row);
    if (error) return { error: "Couldn't save the session." };
  }
  await audit(admin.id, id ? "session_type.update" : "session_type.create", id ? { type: "session_type", id } : undefined, { title });
  refresh();
  return { ok: id ? "Saved." : "Session added." };
}

// One click: a ready-made 30-minute call to start from.
export async function quickAddSession(): Promise<void> {
  const { admin, db } = await requireAdmin("scheduling");
  const { error } = await db.from("session_types").insert({ title: "30-minute call", description: null, duration_minutes: 30, buffer_minutes: 0, position: 0, active: true });
  if (error) return;
  await audit(admin.id, "session_type.create", undefined, { title: "30-minute call" });
  refresh();
}

// A session type nobody has booked can be deleted. Booked ones are switched off instead.
export async function deleteSessionType(fd: FormData): Promise<void> {
  const { admin, db } = await requireAdmin("scheduling");
  const id = text(fd.get("id"), 40);
  if (!isUuid(id)) return;
  const { count } = await db.from("appointments").select("id", { count: "exact", head: true }).eq("session_type_id", id);
  if (count) await db.from("session_types").update({ active: false }).eq("id", id);
  else await db.from("session_types").delete().eq("id", id);
  await audit(admin.id, count ? "session_type.deactivate" : "session_type.delete", { type: "session_type", id });
  refresh();
}
