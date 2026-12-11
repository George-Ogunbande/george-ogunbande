"use client";
import { useActionState, useState, useTransition } from "react";
import { useFormStatus } from "react-dom";
import { Trash2 } from "lucide-react";
import { alertDialog, confirmDialog } from "@/components/dash/dialogs";
import type { Course } from "@/lib/academy/catalog";
import type { FormState } from "@/lib/form-state";
import { slugify } from "@/lib/format";
import { deleteCourse, saveCourse } from "./actions";

function Save({ label }: { label: string }) {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="et-btn et-btn-primary" disabled={pending}>
      {pending ? "Saving…" : label}
    </button>
  );
}

// The course editor: what the course card, course page and Pro box show. Lessons are edited below it.
export function CourseForm({ course }: { course: Course | null }) {
  const [state, action] = useActionState<FormState, FormData>(saveCourse, null);
  const [title, setTitle] = useState(course?.title ?? "");
  const [slug, setSlug] = useState(course?.slug ?? "");
  const [pending, start] = useTransition();
  const outcomes = (course?.outcomes ?? []).map((o) => `${o.title} | ${o.text}`).join("\n");

  return (
    <form action={action} className="et-card et-card-pad et-cp-sec" style={{ display: "grid", gap: 16 }}>
      {course && <input type="hidden" name="original_slug" value={course.slug} />}
      <h2>Course page</h2>
      {state?.error && <p className="et-flash et-flash-warn">{state.error}</p>}
      {state?.ok && <p className="et-flash">{state.ok}</p>}
      <div className="et-form-grid">
        <div className="et-field et-field-wide">
          <label htmlFor="c-title">Title</label>
          <input id="c-title" name="title" value={title} onChange={(e) => setTitle(e.target.value)} required maxLength={160} />
        </div>
        <div className="et-field et-field-wide">
          <label htmlFor="c-tagline">One-line promise</label>
          <input id="c-tagline" name="tagline" defaultValue={course?.tagline ?? ""} maxLength={300} placeholder="Shown under the title on the card and course page" />
        </div>
        <div className="et-field">
          <label htmlFor="c-slug">Web address</label>
          <input id="c-slug" name="slug" value={slug} onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "-"))} maxLength={80} placeholder={slugify(title) || "course-name"} />
          <small>/courses/{slug || slugify(title) || "course-name"}</small>
        </div>
        <div className="et-field">
          <label htmlFor="c-no">Course number</label>
          <input id="c-no" name="no" inputMode="numeric" defaultValue={course?.no ?? 1} />
          <small>Sets the order in the library.</small>
        </div>
        <div className="et-field">
          <label htmlFor="c-badge">Badge</label>
          <input id="c-badge" name="badge" defaultValue={course?.badge ?? ""} maxLength={40} placeholder="e.g. Start here" />
        </div>
        <div className="et-field">
          <label htmlFor="c-hours">About how many hours</label>
          <input id="c-hours" name="hours" inputMode="decimal" defaultValue={course?.hours ?? 3} />
        </div>
        <div className="et-field">
          <label htmlFor="c-count">Lessons planned</label>
          <input id="c-count" name="lesson_count" inputMode="numeric" defaultValue={course?.lessonCount ?? 5} />
          <small>Shown on the card while the course is coming soon.</small>
        </div>
        <div className="et-field">
          <label htmlFor="c-intro">Intro video link</label>
          <input id="c-intro" name="intro_video" type="url" defaultValue={course?.introVideo ?? ""} placeholder="YouTube, Vimeo or video file link" />
        </div>
      </div>
      <label className="et-cp-switch">
        <input type="checkbox" className="et-toggle" name="soon" defaultChecked={course?.soon ?? true} />
        <span>
          <b>Coming soon</b>
          <small>Shows a Notify me form instead of the lessons. Switch off to open the course (it needs at least one lesson).</small>
        </span>
      </label>
      <div className="et-field">
        <label htmlFor="c-outcomes">What they&apos;ll get (up to 3 boxes)</label>
        <textarea id="c-outcomes" name="outcomes" rows={4} defaultValue={outcomes} placeholder={"Title | One sentence\nTitle | One sentence"} />
        <small>One per line: a short title, a | and one sentence.</small>
      </div>
      <div className="et-form-grid">
        <div className="et-field">
          <label htmlFor="c-who">Who it&apos;s for</label>
          <textarea id="c-who" name="for_who" rows={4} defaultValue={(course?.forWho ?? []).join("\n")} placeholder="One per line" />
        </div>
        <div className="et-field">
          <label htmlFor="c-pro">What Pro includes</label>
          <textarea id="c-pro" name="pro_items" rows={4} defaultValue={(course?.proItems ?? []).join("\n")} placeholder="One per line" />
        </div>
      </div>
      <div style={{ display: "flex", gap: 8, justifyContent: "space-between", flexWrap: "wrap" }}>
        <Save label={course ? "Save course" : "Create course"} />
        {course && (
          <button
            type="button"
            className="et-btn et-btn-ghost"
            disabled={pending}
            onClick={async () => {
              if (!(await confirmDialog({ title: `Delete "${course.title}"?`, body: "Its lessons are deleted too. Learner progress is kept.", confirmLabel: "Delete course", danger: true }))) return;
              start(async () => {
                const res = await deleteCourse(course.slug);
                if (res?.error) await alertDialog({ title: "Not deleted", body: res.error });
              });
            }}
          >
            <Trash2 size={16} /> Delete
          </button>
        )}
      </div>
    </form>
  );
}
