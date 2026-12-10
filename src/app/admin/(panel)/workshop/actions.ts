"use server";
import { refresh, updateTag } from "next/cache";
import { after } from "next/server";
import { audit, requireAdmin } from "@/lib/admin";
import { sendDueFor } from "@/lib/data/workshop";
import { isUuid, text, wholeNumber } from "@/lib/validate";
import { mtToIso } from "@/lib/workshop";
import type { Database } from "@/lib/database.types";
import type { FormState } from "@/lib/form-state";

const URL_FIELDS = ["zoom_url", "vip_zoom_url", "calendar_url", "replay_url", "vip_url", "coaching_url", "strategy_call_url", "script_kit_url", "ebook_url"] as const;
const TIME_FIELDS = ["starts_at", "ends_at", "replay_ends_at", "offer_deadline"] as const;

function cleanUrl(v: string): string | null | undefined {
  if (!v) return null;
  try {
    const u = new URL(v);
    return u.protocol === "https:" || u.protocol === "http:" ? u.toString() : undefined;
  } catch {
    return undefined;
  }
}

// Workshop details: the date and links the emails use. Times are typed in Mountain Time.
export async function saveWorkshop(_prev: FormState, fd: FormData): Promise<FormState> {
  const { admin, db } = await requireAdmin("emails");
  const id = text(fd.get("id"), 40);
  const patch: Record<string, string | number | boolean | null> = { title: text(fd.get("title"), 120) || "Client Engine workshop", active: fd.get("active") === "on", updated_at: new Date().toISOString() };

  for (const k of URL_FIELDS) {
    const url = cleanUrl(text(fd.get(k), 600));
    if (url === undefined) return { error: `That ${k.replace(/_/g, " ")} isn't a valid web address. Start it with https://` };
    patch[k] = url;
  }
  for (const k of TIME_FIELDS) {
    const raw = text(fd.get(k), 20);
    const iso = raw ? mtToIso(raw) : null;
    if (raw && !iso) return { error: `That ${k.replace(/_/g, " ")} isn't a valid date and time.` };
    patch[k] = iso;
  }
  const starts = patch.starts_at as string | null;
  const ends = patch.ends_at as string | null;
  if (starts && ends && new Date(ends) <= new Date(starts)) return { error: "The workshop has to end after it starts." };
  const deadline = patch.offer_deadline as string | null;
  if (ends && deadline && new Date(deadline) <= new Date(ends)) return { error: "The offer deadline has to be after the workshop ends." };

  const count = wholeNumber(fd.get("guarantee_count"), 1, 1000);
  if (count === null) return { error: "The guarantee number has to be a whole number, like 20." };
  patch.guarantee_count = count;
  patch.client_result = text(fd.get("client_result"), 600) || null;

  if (id) {
    if (!isUuid(id)) return { error: "That workshop could not be found." };
    const { error } = await db.from("workshops").update(patch as Database["public"]["Tables"]["workshops"]["Update"]).eq("id", id);
    if (error) return { error: "Couldn't save. Please try again." };
  } else {
    const { error } = await db.from("workshops").insert(patch as Database["public"]["Tables"]["workshops"]["Insert"]);
    if (error) return { error: "Couldn't save. Please try again." };
  }
  await audit(admin.id, "workshop.save", id ? { type: "workshop", id } : undefined);
  updateTag("workshop");
  refresh();
  return { ok: "Saved." };
}

// "Attendance is final" starts the after-workshop emails (8 to 13), so it is a deliberate switch.
export async function setAttendanceFinal(fd: FormData) {
  const { admin, db } = await requireAdmin("emails");
  const id = text(fd.get("id"), 40);
  if (!isUuid(id)) return;
  const value = fd.get("value") === "1";
  await db.from("workshops").update({ attendance_final: value, updated_at: new Date().toISOString() }).eq("id", id);
  await audit(admin.id, value ? "workshop.attendance_final" : "workshop.attendance_reopened", { type: "workshop", id });
  refresh();
}

const TAGS = ["vip", "attended", "coaching"] as const;

// Turn a tag on or off for one person. Buying VIP sends the VIP welcome (Email 2) straight away; Coaching stops the
// offer emails.
export async function setTag(fd: FormData) {
  const { admin, db } = await requireAdmin("emails");
  const id = text(fd.get("id"), 40);
  const tag = TAGS.find((t) => t === fd.get("tag"));
  if (!isUuid(id) || !tag) return;
  const on = fd.get("value") === "1";
  const patch = tag === "vip" ? { vip: on, vip_at: on ? new Date().toISOString() : null } : { [tag]: on };
  const { error } = await db.from("workshop_contacts").update(patch).eq("id", id);
  if (error) return;
  await audit(admin.id, "workshop.tag", { type: "workshop_contact", id }, { tag, on });
  if (on && tag === "vip") after(() => sendDueFor(id));
  refresh();
}

// Paste the emails of everyone who joined the live Zoom (one per line, or separated by commas or spaces).
export async function markAttended(_prev: FormState, fd: FormData): Promise<FormState> {
  const { admin, db } = await requireAdmin("emails");
  const workshopId = text(fd.get("id"), 40);
  if (!isUuid(workshopId)) return { error: "That workshop could not be found." };
  const emails = [...new Set(text(fd.get("emails"), 20000).toLowerCase().split(/[\s,;]+/).filter((e) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e)))].slice(0, 2000);
  if (!emails.length) return { error: "Paste at least one email address." };
  const { data, error } = await db.from("workshop_contacts").update({ attended: true }).eq("workshop_id", workshopId).in("email", emails).select("id");
  if (error) return { error: "Couldn't save. Please try again." };
  await audit(admin.id, "workshop.attended_bulk", { type: "workshop", id: workshopId }, { matched: data?.length ?? 0, pasted: emails.length });
  refresh();
  const matched = data?.length ?? 0;
  const missed = emails.length - matched;
  return { ok: `${matched} marked as attended${missed ? `. ${missed} ${missed === 1 ? "address wasn't" : "addresses weren't"} on the list` : ""}.` };
}
