import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  // One address for Google: www.yourschool.com redirects permanently to yourschool.com.
  const host = request.headers.get("host") ?? "";
  if (host.startsWith("www.")) {
    const url = request.nextUrl.clone();
    url.host = host.slice(4);
    url.port = "";
    url.protocol = "https:";
    return NextResponse.redirect(url, 308);
  }
  // Unknown course or lesson URLs get a real 404 status (not a 200 "not found" page), checked against the catalogue.
  const m = request.nextUrl.pathname.match(/^\/courses\/([^/]+)(?:\/([^/]+))?\/?$/);
  if (m && (await courseUrlExists(m[1], m[2])) === false) {
    return NextResponse.rewrite(new URL("/__not-found", request.url), { status: 404 });
  }
  return updateSession(request);
}

// Checks the course (and lesson number) against Admin > Courses. Returns null when the database can't be reached, so
// a hiccup never turns a real page into a 404.
async function courseUrlExists(slug: string, lesson?: string): Promise<boolean | null> {
  if (!/^[a-z0-9-]{2,80}$/.test(slug)) return false;
  const n = lesson ? Number(lesson.match(/^lesson-(\d{1,2})$/)?.[1] ?? 0) : 0;
  if (lesson && !n) return false;
  try {
    const url = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/rest/v1/academy_courses?slug=eq.${slug}&select=soon,academy_lessons(position)`;
    const key = process.env.SUPABASE_SECRET_KEY ?? "";
    const res = await fetch(url, { headers: { apikey: key, Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(2500) });
    if (!res.ok) return null;
    const rows = (await res.json()) as { soon: boolean; academy_lessons: { position: number }[] }[];
    const c = rows[0];
    if (!c) return false;
    if (!lesson) return true;
    return !c.soon && c.academy_lessons.some((l) => l.position === n);
  } catch {
    return null;
  }
}
