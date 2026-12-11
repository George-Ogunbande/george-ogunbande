"use client";
import { useTransition } from "react";
import Link from "next/link";
import { ArrowDown, ArrowUp, Plus, Trash2, Video } from "lucide-react";
import { alertDialog, confirmDialog } from "@/components/dash/dialogs";
import type { Lesson } from "@/lib/academy/catalog";
import { deleteLesson, moveLesson } from "./actions";

// The lessons of one course, in order, with move up/down and delete. The order is the lesson number on the site.
export function LessonList({ course, lessons }: { course: string; lessons: Lesson[] }) {
  const [pending, start] = useTransition();
  return (
    <section className="et-card">
      <div className="et-card-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12 }}>
        <h2>Lessons</h2>
        <Link href={`/admin/courses/${course}/lessons/new`} className="et-btn et-btn-primary et-btn-sm">
          <Plus size={14} /> Add lesson
        </Link>
      </div>
      {lessons.length ? (
        <div className="et-table-wrap">
          <table className="et-table">
            <tbody>
              {lessons.map((l, i) => (
                <tr key={l.id}>
                  <td style={{ width: 36 }}>{i + 1}</td>
                  <td>
                    <Link href={`/admin/courses/${course}/lessons/${l.id}`}>
                      <b>{l.title}</b>
                    </Link>
                    <small style={{ display: "block", color: "var(--a-muted)" }}>
                      {l.minutes} min · {l.task ? "Task" : "No task"} · {l.workbook.url ? "Workbook ready" : "No workbook file"}
                    </small>
                  </td>
                  <td style={{ whiteSpace: "nowrap" }}>
                    {l.video ? (
                      <span className="et-status et-status-green">
                        <Video size={12} style={{ marginRight: 4 }} /> Video
                      </span>
                    ) : (
                      <span className="et-status et-status-amber">No video</span>
                    )}
                  </td>
                  <td style={{ whiteSpace: "nowrap", textAlign: "right" }}>
                    <button type="button" className="et-icon-btn" aria-label="Move up" disabled={pending || i === 0} onClick={() => start(async () => void (await moveLesson(l.id, course, -1)))}>
                      <ArrowUp size={15} />
                    </button>
                    <button type="button" className="et-icon-btn" aria-label="Move down" disabled={pending || i === lessons.length - 1} onClick={() => start(async () => void (await moveLesson(l.id, course, 1)))}>
                      <ArrowDown size={15} />
                    </button>
                    <button
                      type="button"
                      className="et-icon-btn"
                      aria-label={`Delete ${l.title}`}
                      disabled={pending}
                      onClick={async () => {
                        if (!(await confirmDialog({ title: `Delete "${l.title}"?`, body: "The lessons after it move up one number.", confirmLabel: "Delete lesson", danger: true }))) return;
                        start(async () => {
                          const res = await deleteLesson(l.id, course);
                          if (res.error) await alertDialog({ title: "Not deleted", body: res.error });
                        });
                      }}
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="et-empty et-card-pad">No lessons yet. Add the first one; the course opens once it has lessons and Coming soon is switched off.</p>
      )}
    </section>
  );
}
