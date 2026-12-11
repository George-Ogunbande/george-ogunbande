import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { ExternalLink } from "lucide-react";
import { requireAdmin } from "@/lib/admin";
import { isLive } from "@/lib/academy/catalog";
import { loadAcademy } from "@/lib/academy/content";
import { CourseForm } from "../CourseForm";
import { LessonList } from "../LessonList";

export const metadata = { title: "Edit course" };

type Props = { params: Promise<{ slug: string }> };

// One course: its page details and its lessons.
export default function EditCourse({ params }: Props) {
  return (
    <div className="et-page">
      <Suspense fallback={<div className="et-skel" style={{ height: 520 }} />}>
        <Body params={params} />
      </Suspense>
    </div>
  );
}

async function Body({ params }: Props) {
  await connection();
  await requireAdmin("courses");
  const { slug } = await params;
  const course = (await loadAcademy()).courses.find((c) => c.slug === slug);
  if (!course) notFound();
  return (
    <>
      <div className="et-page-head">
        <div>
          <Link href="/admin/courses" className="et-muted">← Courses</Link>
          <h1>{course.title}</h1>
          <p className="et-muted">
            <span className={`et-status et-status-${isLive(course) ? "green" : "amber"}`}>{isLive(course) ? "Live" : course.soon ? "Coming soon" : "No lessons yet"}</span>{" "}
            <a href={`/courses/${course.slug}`} target="_blank" rel="noopener noreferrer">
              View on the site <ExternalLink size={12} style={{ verticalAlign: "-1px" }} />
            </a>
          </p>
        </div>
      </div>
      <div style={{ display: "grid", gap: 20 }}>
        <LessonList course={course.slug} lessons={course.lessons} />
        <CourseForm course={course} />
      </div>
    </>
  );
}
