import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { sessionUser } from "@/lib/supabase/session";
import { signedDownloadUrl } from "@/lib/r2";
import { isUuid } from "@/lib/validate";

// GET /api/documents/<id>/download: sends the signed-in viewer to a short-lived link for a document.
// The lookup runs as the viewer, so the database's rules decide who may open it (public, enrolled, the course owner or an admin).
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const to = (path: string) => NextResponse.redirect(new URL(path, request.url));
  if (!isUuid(id)) return to("/library");
  const supabase = await createClient();
  const viewer = await sessionUser(supabase);
  if (!viewer) return to(`/login?next=${encodeURIComponent(request.nextUrl.pathname)}`);
  const { data: doc } = await supabase.from("documents").select("file_key, file_url, file_name, title").eq("id", id).maybeSingle();
  if (!doc) return to("/library");
  // Files uploaded before keys were stored fall back to their saved address.
  if (!doc.file_key) return NextResponse.redirect(doc.file_url);
  const ext = doc.file_key.split(".").pop() ?? "pdf";
  return NextResponse.redirect(await signedDownloadUrl(doc.file_key, doc.file_name || `${doc.title}.${ext}`));
}
