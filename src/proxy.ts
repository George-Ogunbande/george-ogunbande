import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";
import { getCourse, isLive } from "@/lib/academy/catalog";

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
  if (m && !courseUrlExists(m[1], m[2])) {
    return NextResponse.rewrite(new URL("/__not-found", request.url), { status: 404 });
  }
  return updateSession(request);
}

function courseUrlExists(slug: string, lesson?: string) {
  const c = getCourse(slug);
  if (!c) return false;
  if (!lesson) return true;
  const n = Number(lesson.match(/^lesson-(\d{1,2})$/)?.[1] ?? 0);
  return isLive(c) && n >= 1 && n <= c.lessons.length;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|api/upload|api/paystack/webhook|api/stripe/webhook|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
