"use client";
import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { Uploader } from "@/components/dash/Uploader";
import type { Lesson } from "@/lib/academy/catalog";
import type { FormState } from "@/lib/form-state";
import { saveLesson } from "./actions";

function Save({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="et-btn et-btn-primary" disabled={pending}>
      {pending ? "Saving…" : label}
    </button>
  );
}

// One lesson: what the lesson player shows. Videos and workbooks can be uploaded here or pasted as a link.
export function LessonForm({ course, lesson }: { course: string; lesson: Lesson | null }) {
  const [state, action] = useActionState<FormState, FormData>(saveLesson, null);
  return (
    <form action={action} className="et-cp-form" style={{ display: "grid", gap: 16 }}>
      <input type="hidden" name="course" value={course} />
      {lesson && <input type="hidden" name="id" value={lesson.id} />}
      {state?.error && <p className="et-flash et-flash-warn">{state.error}</p>}
      {state?.ok && <p className="et-flash">{state.ok}</p>}

      <section className="et-card et-card-pad et-cp-sec" style={{ display: "grid", gap: 14 }}>
        <h2>Lesson</h2>
        <div className="et-form-grid">
          <div className="et-field et-field-wide">
            <label htmlFor="l-title">Title</label>
            <input id="l-title" name="title" defaultValue={lesson?.title ?? ""} required maxLength={160} />
          </div>
          <div className="et-field et-field-wide">
            <label htmlFor="l-summary">One-line summary</label>
            <input id="l-summary" name="summary" defaultValue={lesson?.summary ?? ""} maxLength={300} placeholder="Shown in the lesson list on the course page" />
          </div>
          <div className="et-field">
            <label htmlFor="l-min">Minutes</label>
            <input id="l-min" name="minutes" inputMode="numeric" defaultValue={lesson?.minutes ?? 30} />
          </div>
          <div className="et-field">
            <label htmlFor="l-tool">Interactive tool</label>
            <select id="l-tool" name="tool" defaultValue={lesson?.tool ?? ""}>
              <option value="">None</option>
              <option value="cold-lead">Cold-lead calculator</option>
              <option value="one-liner">One-sentence builder</option>
            </select>
          </div>
        </div>
      </section>

      <section className="et-card et-card-pad et-cp-sec" style={{ display: "grid", gap: 14 }}>
        <h2>Video</h2>
        <div className="et-field">
          <label htmlFor="l-video">Video link</label>
          <input id="l-video" name="video" type="url" defaultValue={lesson?.video ?? ""} placeholder="YouTube or Vimeo link, or leave empty and upload below" />
          <small>Until there&apos;s a video, the lesson shows &quot;The video for this lesson is coming soon&quot;.</small>
        </div>
        <Uploader name="video_file" kind="video" label="Or click or drop a video file (MP4)" />
      </section>

      <section className="et-card et-card-pad et-cp-sec" style={{ display: "grid", gap: 14 }}>
        <h2>Do it now</h2>
        <div className="et-field">
          <label htmlFor="l-task">Task</label>
          <textarea id="l-task" name="task_text" rows={3} defaultValue={lesson?.task?.text ?? ""} maxLength={1500} placeholder="What the learner does right after watching. Leave empty for no task box." />
        </div>
        <div className="et-form-grid">
          <div className="et-field">
            <label htmlFor="l-quote">Message to copy (optional)</label>
            <input id="l-quote" name="task_quote" defaultValue={lesson?.task?.quote ?? ""} maxLength={300} placeholder="Shown in italics after the task" />
          </div>
          <div className="et-field">
            <label htmlFor="l-check">Tick box label</label>
            <input id="l-check" name="task_check" defaultValue={lesson?.task?.check ?? ""} maxLength={120} placeholder="e.g. I sent my first message" />
          </div>
        </div>
        <div className="et-field">
          <label htmlFor="l-notes">Written notes (optional)</label>
          <textarea id="l-notes" name="notes" rows={5} defaultValue={(lesson?.notes ?? []).join("\n\n")} maxLength={12000} placeholder="Shown under the video. Leave an empty line between paragraphs." />
        </div>
      </section>

      <section className="et-card et-card-pad et-cp-sec" style={{ display: "grid", gap: 14 }}>
        <h2>Pro workbook</h2>
        <div className="et-field">
          <label htmlFor="l-wbt">Workbook name</label>
          <input id="l-wbt" name="workbook_title" defaultValue={lesson?.workbook.title ?? ""} maxLength={200} placeholder="e.g. Lesson 1 workbook: cold-lead tracker + 3 message templates" />
          <small>Free learners see this name locked; Pro learners get the download.</small>
        </div>
        <div className="et-field">
          <label htmlFor="l-wbu">Workbook link</label>
          <input id="l-wbu" name="workbook_url" type="url" defaultValue={lesson?.workbook.url ?? ""} placeholder="Google Doc or file link, or upload below" />
        </div>
        <Uploader name="workbook_file" kind="document" label="Or click or drop the workbook (PDF, Word, Excel)" />
      </section>

      <div>
        <Save label={lesson ? "Save lesson" : "Add lesson"} />
      </div>
    </form>
  );
}
