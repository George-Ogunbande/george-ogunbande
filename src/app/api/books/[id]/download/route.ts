import { NextResponse, type NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { sessionUser } from "@/lib/supabase/session";
import { signedDownloadUrl } from "@/lib/r2";

// GET /api/books/<id>/download: sends the buyer to a download link for the e-book that works for five minutes.
// Only for the signed-in account that paid for it, so a shared link is no use to anyone else.
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const to = (path: string) => NextResponse.redirect(new URL(path, request.url));
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return to("/library/books");
  const viewer = await sessionUser(await createClient());
  if (!viewer) return to(`/login?next=${encodeURIComponent("/library/books")}`);
  const db = createAdminClient();
  const [{ data: paid }, { data: book }] = await Promise.all([
    db.from("payments").select("id").eq("user_id", viewer.id).eq("book_id", id).eq("book_format", "digital").eq("status", "success").limit(1),
    db.from("books").select("slug, file_key, file_name").eq("id", id).maybeSingle(),
  ]);
  if (!paid?.length || !book?.file_key) return to("/library/books?download=unavailable");
  const ext = book.file_key.split(".").pop() ?? "pdf";
  return NextResponse.redirect(await signedDownloadUrl(book.file_key, book.file_name || `${book.slug}.${ext}`));
}
