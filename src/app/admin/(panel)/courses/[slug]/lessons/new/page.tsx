import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { loadAcademy } from "@/lib/academy/content";
import { LessonForm } from "../../../LessonForm";

export const metadata = { title: "Add lesson" };

export default async function NewLesson({ params }: { params: Promise<{ slug: string }> }) {
  await requireAdmin("courses");
  const { slug } = await params;
  const course = (await loadAcademy()).courses.find((c) => c.slug === slug);
  if (!course) notFound();
  return (
    <div className="et-page">
      <div className="et-page-head">
        <div>
          <Link href={`/admin/courses/${slug}`} className="et-muted">← {course.title}</Link>
          <h1>Add lesson {course.lessons.length + 1}</h1>
        </div>
      </div>
      <LessonForm course={slug} lesson={null} />
    </div>
  );
}
