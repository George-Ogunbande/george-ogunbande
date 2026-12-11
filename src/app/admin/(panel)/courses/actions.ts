"use server";
import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { audit, requireAdmin } from "@/lib/admin";
import { toMinor, slugify } from "@/lib/format";
import type { FormState } from "@/lib/form-state";

// Admin > Courses: everything the course library, course pages and lesson player show. Every save refreshes the
// cached academy (tag "academy") so the public pages change straight away.

const str = (fd: FormData, key: string, max = 300) => String(fd.get(key) ?? "").trim().slice(0, max);
const lines = (fd: FormData, key: string, max = 20) =>
  str(fd, key, 4000)
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, max);
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const SLUG = /^[a-z0-9-]{2,80}$/;
const url = (v: string) => (!v ? null : /^https?:\/\/\S+$/i.test(v) ? v.slice(0, 600) : undefined);

function changed() {
  updateTag("academy");
  refresh();
}

// "Title | text" per line for the three outcome boxes on a course page.
function outcomes(fd: FormData) {
  return lines(fd, "outcomes", 6).map((l) => {
    const [title, ...rest] = l.split("|");
    return { title: title.trim(), text: rest.join("|").trim() };
  });
}

export async function saveCourse(_prev: FormState, fd: FormData): Promise<FormState> {
  const { admin, db } = await requireAdmin("courses");
  const original = str(fd, "original_slug", 80);
  const title = str(fd, "title", 160);
  const slug = (str(fd, "slug", 80) || slugify(title)).toLowerCase();
  if (title.length < 2) return { error: "Give the course a title." };
  if (!SLUG.test(slug)) return { error: "The web address can only use lowercase letters, numbers and dashes." };
  if (["new", "settings", "academy"].includes(slug)) return { error: "That web address is reserved. Pick another." };
  const intro = url(str(fd, "intro_video", 600));
  if (intro === undefined) return { error: "The intro video must be a full link starting with https://, or left empty." };
  const row = {
    slug,
    no: Math.max(1, Math.min(99, Math.floor(Number(str(fd, "no", 4))) || 1)),
    title,
    tagline: str(fd, "tagline", 300),
    badge: str(fd, "badge", 40) || null,
    hours: Math.max(0.5, Math.min(100, Number(str(fd, "hours", 6)) || 1)),
    lesson_count: Math.max(1, Math.min(50, Math.floor(Number(str(fd, "lesson_count", 4))) || 5)),
    soon: fd.get("soon") === "on",
    intro_video: intro,
    outcomes: outcomes(fd),
    for_who: lines(fd, "for_who", 8),
    pro_items: lines(fd, "pro_items", 8),
    updated_at: new Date().toISOString(),
  };
  const res = original ? await db.from("academy_courses").update(row).eq("slug", original) : await db.from("academy_courses").insert(row);
  if (res.error) return { error: res.error.code === "23505" ? `Another course already uses /courses/${slug}. Pick another web address.` : "Couldn't save the course." };
  await audit(admin.id, original ? "academy.course.update" : "academy.course.create", { type: "academy_course", id: slug }, { title });
  changed();
  if (!original || original !== slug) redirect(`/admin/courses/${slug}?saved=1`);
  return { ok: "Course saved. The site is updated." };
}

export async function deleteCourse(slug: string): Promise<{ error?: string }> {
  const { admin, db } = await requireAdmin("courses");
  if (!SLUG.test(slug)) return { error: "Couldn't delete the course." };
  const { count } = await db.from("academy_access").select("id", { count: "exact", head: true }).eq("course", slug).is("refunded_at", null);
  if (count) return { error: "People have bought Pro for this course, so it can't be deleted. Switch it to Coming soon to hide its lessons instead." };
  const { error } = await db.from("academy_courses").delete().eq("slug", slug);
  if (error) return { error: "Couldn't delete the course." };
  await audit(admin.id, "academy.course.delete", { type: "academy_course", id: slug });
  changed();
  redirect("/admin/courses");
}

export async function saveLesson(_prev: FormState, fd: FormData): Promise<FormState> {
  const { admin, db } = await requireAdmin("courses");
  const id = str(fd, "id", 40);
  const course = str(fd, "course", 80);
  if (!SLUG.test(course) || (id && !UUID.test(id))) return { error: "Couldn't save the lesson." };
  const title = str(fd, "title", 160);
  if (title.length < 2) return { error: "Give the lesson a title." };
  // An uploaded file wins over a pasted link.
  const video = url(str(fd, "video_file", 600) || str(fd, "video", 600));
  if (video === undefined) return { error: "The video must be a full link (YouTube, Vimeo or a video file) starting with https://, or left empty." };
  const workbook = url(str(fd, "workbook_file", 600) || str(fd, "workbook_url", 600));
  if (workbook === undefined) return { error: "The workbook link must start with https://, or be left empty." };
  const taskText = str(fd, "task_text", 1500);
  const tool = str(fd, "tool", 20);
  const row = {
    course_slug: course,
    title,
    summary: str(fd, "summary", 300),
    minutes: Math.max(1, Math.min(600, Math.floor(Number(str(fd, "minutes", 4))) || 20)),
    video,
    notes: str(fd, "notes", 12000)
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean)
      .slice(0, 40),
    task_text: taskText || null,
    task_quote: taskText ? str(fd, "task_quote", 300) || null : null,
    task_check: taskText ? str(fd, "task_check", 120) || "Done" : null,
    workbook_title: str(fd, "workbook_title", 200),
    workbook_url: workbook,
    tool: tool === "cold-lead" || tool === "one-liner" ? tool : null,
    updated_at: new Date().toISOString(),
  };
  let saved: { id: string } | null = null;
  if (id) {
    const { data, error } = await db.from("academy_lessons").update(row).eq("id", id).select("id").single();
    if (error) return { error: "Couldn't save the lesson." };
    saved = data;
  } else {
    const { data: last } = await db.from("academy_lessons").select("position").eq("course_slug", course).order("position", { ascending: false }).limit(1).maybeSingle();
    const { data, error } = await db.from("academy_lessons").insert({ ...row, position: (last?.position ?? 0) + 1 }).select("id").single();
    if (error) return { error: "Couldn't add the lesson." };
    saved = data;
  }
  await audit(admin.id, id ? "academy.lesson.update" : "academy.lesson.create", { type: "academy_lesson", id: saved.id }, { course, title });
  changed();
  if (!id) redirect(`/admin/courses/${course}?lesson=added`);
  return { ok: "Lesson saved. The site is updated." };
}

// Lessons are numbered by position; deleting one closes the gap so lesson URLs stay 1, 2, 3...
async function renumber(course: string) {
  const { db } = await requireAdmin("courses");
  const { data } = await db.from("academy_lessons").select("id, position").eq("course_slug", course).order("position");
  const list = data ?? [];
  // Move out of the way first so the unique (course, position) pair never clashes mid-update.
  for (const [i, l] of list.entries()) await db.from("academy_lessons").update({ position: 1000 + i }).eq("id", l.id);
  for (const [i, l] of list.entries()) await db.from("academy_lessons").update({ position: i + 1 }).eq("id", l.id);
}

export async function deleteLesson(id: string, course: string): Promise<{ error?: string }> {
  const { admin, db } = await requireAdmin("courses");
  if (!UUID.test(id) || !SLUG.test(course)) return { error: "Couldn't delete the lesson." };
  const { error } = await db.from("academy_lessons").delete().eq("id", id);
  if (error) return { error: "Couldn't delete the lesson." };
  await renumber(course);
  await audit(admin.id, "academy.lesson.delete", { type: "academy_lesson", id }, { course });
  changed();
  return {};
}

export async function moveLesson(id: string, course: string, dir: -1 | 1): Promise<{ error?: string }> {
  const { db } = await requireAdmin("courses");
  if (!UUID.test(id) || !SLUG.test(course)) return { error: "Couldn't move the lesson." };
  const { data } = await db.from("academy_lessons").select("id, position").eq("course_slug", course).order("position");
  const list = data ?? [];
  const i = list.findIndex((l) => l.id === id);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= list.length) return {};
  const a = list[i];
  const b = list[j];
  await db.from("academy_lessons").update({ position: -1 }).eq("id", a.id);
  await db.from("academy_lessons").update({ position: a.position }).eq("id", b.id);
  await db.from("academy_lessons").update({ position: b.position }).eq("id", a.id);
  changed();
  return {};
}

export async function saveAcademySettings(_prev: FormState, fd: FormData): Promise<FormState> {
  const { admin, db } = await requireAdmin("courses");
  const price = (k: string) => toMinor(str(fd, k, 20));
  const prices = { price_pro: price("price_pro"), price_all_month: price("price_all_month"), price_all_year: price("price_all_year"), price_program: price("price_program") };
  if (Object.values(prices).some((p) => !(p >= 100 && p <= 5_000_000))) return { error: "Each price must be between $1 and $50,000." };
  const welcome = url(str(fd, "welcome_file", 600) || str(fd, "welcome_video", 600));
  const why = url(str(fd, "why_file", 600) || str(fd, "why_video", 600));
  if (welcome === undefined || why === undefined) return { error: "Videos must be full links starting with https://, or left empty." };
  const { error } = await db
    .from("academy_settings")
    .upsert({ id: true, ...prices, welcome_video: welcome, why_video: why, program_title: str(fd, "program_title", 80) || "Get Customers", updated_at: new Date().toISOString() });
  if (error) return { error: "Couldn't save the settings." };
  await audit(admin.id, "academy.settings.update", { type: "academy_settings", id: "1" });
  changed();
  return { ok: "Saved. Prices and videos are updated on the site." };
}
