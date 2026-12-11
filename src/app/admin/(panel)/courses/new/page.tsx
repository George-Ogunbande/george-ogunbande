import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { CourseForm } from "../CourseForm";

export const metadata = { title: "New course" };

export default async function NewCourse() {
  await requireAdmin("courses");
  return (
    <div className="et-page">
      <div className="et-page-head">
        <div>
          <Link href="/admin/courses" className="et-muted">← Courses</Link>
          <h1>New course</h1>
          <p className="et-muted">Starts as Coming soon with a Notify me form. Add lessons, then switch Coming soon off to open it.</p>
        </div>
      </div>
      <CourseForm course={null} />
    </div>
  );
}
