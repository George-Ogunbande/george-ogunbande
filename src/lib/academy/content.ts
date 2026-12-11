import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { isLive, type Academy, type Course } from "./catalog";

// The academy as edited in Admin > Courses. Cached; every admin save calls updateTag("academy").
export async function getAcademy(): Promise<Academy> {
  "use cache";
  cacheTag("academy");
  cacheLife("hours");
  return loadAcademy();
}

// Uncached read, for the admin screens.
export async function loadAcademy(): Promise<Academy> {
  const db = createAdminClient();
  const [{ data: courses }, { data: lessons }, { data: s }] = await Promise.all([
    db.from("academy_courses").select("*").order("no").order("slug"),
    db.from("academy_lessons").select("*").order("position"),
    db.from("academy_settings").select("*").eq("id", true).maybeSingle(),
  ]);
  const list: Course[] = (courses ?? []).map((c) => ({
    slug: c.slug,
    no: c.no,
    title: c.title,
    tagline: c.tagline,
    badge: c.badge,
    hours: Number(c.hours),
    lessonCount: c.lesson_count,
    soon: c.soon,
    introVideo: c.intro_video,
    outcomes: (c.outcomes as { title: string; text: string }[]) ?? [],
    forWho: (c.for_who as string[]) ?? [],
    proItems: (c.pro_items as string[]) ?? [],
    lessons: (lessons ?? [])
      .filter((l) => l.course_slug === c.slug)
      .map((l) => ({
        id: l.id,
        title: l.title,
        summary: l.summary,
        minutes: l.minutes,
        video: l.video,
        notes: (l.notes as string[]) ?? [],
        task: l.task_text ? { text: l.task_text, quote: l.task_quote, check: l.task_check || "Done" } : null,
        workbook: { title: l.workbook_title, url: l.workbook_url },
        tool: (l.tool as "cold-lead" | "one-liner" | null) ?? null,
      })),
  }));
  return {
    courses: list,
    prices: {
      pro: s?.price_pro ?? 6700,
      allAccessMonth: s?.price_all_month ?? 2900,
      allAccessYear: s?.price_all_year ?? 29000,
      program: s?.price_program ?? 19700,
      currency: "cad",
    },
    videos: { welcome: s?.welcome_video ?? null, whyLearn: s?.why_video ?? null },
    program: { no: 1, title: s?.program_title ?? "Get Customers" },
  };
}

export async function getCourse(slug: string) {
  return (await getAcademy()).courses.find((c) => c.slug === slug) ?? null;
}

export async function liveCourses() {
  return (await getAcademy()).courses.filter(isLive);
}
