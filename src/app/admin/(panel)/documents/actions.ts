"use server";
import { refresh } from "next/cache";
import { audit, requireAdmin } from "@/lib/admin";
import { deleteObject, keyFromUrl } from "@/lib/r2";
import { isUuid, text } from "@/lib/validate";
import type { Database } from "@/lib/database.types";
import type { FormState } from "@/lib/form-state";

type Visibility = Database["public"]["Enums"]["document_visibility"];
const VIS: Visibility[] = ["public", "enrolled", "private"];
const MAX_BYTES = 200 * 1024 * 1024;
const str = (fd: FormData, key: string, max = 300) => text(fd.get(key), max);

export async function addDocument(_prev: FormState, fd: FormData): Promise<FormState> {
  const { admin, db } = await requireAdmin("documents");

  // The file must be one uploaded through the document uploader. The storage key comes from the address, never the form.
  const url = str(fd, "file", 600);
  if (!url) return { error: "Upload a file first." };
  const key = keyFromUrl(url);
  if (!key?.startsWith("documents/")) return { error: "The file has to be uploaded here. Upload it again." };

  const fileName = str(fd, "file_name", 200);
  const title = str(fd, "title", 160) || fileName;
  if (!title) return { error: "Give the document a title." };

  const courseId = str(fd, "course_id", 40) || null;
  if (courseId) {
    if (!isUuid(courseId)) return { error: "Pick a valid course." };
    const { data: course } = await db.from("courses").select("id").eq("id", courseId).maybeSingle();
    if (!course) return { error: "That course no longer exists." };
  }

  let visibility = str(fd, "visibility", 20) as Visibility;
  if (!VIS.includes(visibility)) visibility = "enrolled";
  if (visibility === "enrolled" && !courseId) return { error: "Pick a course for documents limited to enrolled students." };

  const size = Math.floor(Number(str(fd, "file_size", 20)));
  const { data, error } = await db
    .from("documents")
    .insert({
      title,
      description: str(fd, "description", 1000) || null,
      file_url: url,
      file_key: key,
      file_name: fileName || null,
      file_size: Number.isFinite(size) && size > 0 && size <= MAX_BYTES ? size : null,
      mime_type: str(fd, "file_type", 120) || null,
      course_id: courseId,
      visibility,
      uploaded_by: admin.id,
    })
    .select("id")
    .single();
  if (error || !data) return { error: "Could not save the document." };
  await audit(admin.id, "document.create", { type: "document", id: data.id }, { title });
  refresh();
  return { ok: "Document added." };
}

export async function updateDocument(fd: FormData) {
  const { admin, db } = await requireAdmin("documents");
  const id = str(fd, "id", 40);
  const visibility = str(fd, "visibility", 20) as Visibility;
  if (!isUuid(id) || !VIS.includes(visibility)) return;
  const { data: doc } = await db.from("documents").select("course_id").eq("id", id).maybeSingle();
  if (!doc) return;
  // Enrolled-only needs a course to be enrolled in; otherwise nobody could open it.
  if (visibility === "enrolled" && !doc.course_id) return;
  await db.from("documents").update({ visibility }).eq("id", id);
  await audit(admin.id, "document.visibility", { type: "document", id }, { visibility });
  refresh();
}

export async function deleteDocument(fd: FormData) {
  const { admin, db } = await requireAdmin("documents");
  const id = str(fd, "id", 40);
  if (!isUuid(id)) return;
  const { data } = await db.from("documents").select("file_key, title").eq("id", id).maybeSingle();
  if (!data) return;
  const { error } = await db.from("documents").delete().eq("id", id);
  if (error) return;
  // Only after the row is gone, so a failed delete never leaves a record pointing at a missing file.
  await deleteObject(data.file_key);
  await audit(admin.id, "document.delete", { type: "document", id }, { title: data.title });
  refresh();
}
