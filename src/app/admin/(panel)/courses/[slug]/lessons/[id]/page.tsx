import Link from "next/link";
import { notFound } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { requireAdmin } from "@/lib/admin";
import { isLive, lessonPath } from "@/lib/academy/catalog";
import { loadAcademy } from "@/lib/academy/content";
import { LessonForm } from "../../../LessonForm";

export const metadata = { title: "Edit lesson" };

export default async function EditLesson({ params }: { params: Promise<{ slug: string; id: string }> }) {
  await requireAdmin("courses");
  const { slug, id } = await params;
  const course = (await loadAcademy()).courses.find((c) => c.slug === slug);
  const i = course?.lessons.findIndex((l) => l.id === id) ?? -1;
  if (!course || i < 0) notFound();
  const lesson = course.lessons[i];
  return (
    <div className="et-page">
      <div className="et-page-head">
        <div>
          <Link href={`/admin/courses/${slug}`} className="et-muted">← {course.title}</Link>
          <h1>
            Lesson {i + 1}: {lesson.title}
          </h1>
          {isLive(course) && (
            <p className="et-muted">
              <a href={lessonPath(slug, i + 1)} target="_blank" rel="noopener noreferrer">
                View on the site <ExternalLink size={12} style={{ verticalAlign: "-1px" }} />
              </a>
            </p>
          )}
        </div>
      </div>
      <LessonForm course={slug} lesson={lesson} />
    </div>
  );
}
