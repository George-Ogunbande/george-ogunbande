import { CourseTiles } from "@/components/dash/CourseTiles";
import { Empty, PageHead } from "@/components/dash/ui";
import { isLive, lessonPath } from "@/lib/academy/catalog";
import { getAcademy } from "@/lib/academy/content";
import { getAccess, getAllProgress, getViewer } from "@/lib/academy/server";

export const metadata = { title: "My courses" };

// The learner's free courses (Autopilot Academy): every course they've started or bought Pro for, with progress.
export default async function MyCourses() {
  const viewer = await getViewer();
  const [{ courses }, done, access] = await Promise.all([getAcademy(), getAllProgress(viewer?.id), getAccess(viewer?.id)]);
  const mine = courses.filter((c) => isLive(c) && ((done[c.slug] ?? 0) > 0 || access.pro.has(c.slug)));
  const tiles = mine.map((c) => {
    const n = Math.min(done[c.slug] ?? 0, c.lessons.length);
    const value = c.lessons.length ? Math.round((n / c.lessons.length) * 100) : 0;
    const next = Math.min(n + 1, c.lessons.length);
    return {
      id: c.slug,
      title: c.title,
      summary: c.tagline,
      coverUrl: null,
      href: lessonPath(c.slug, next),
      tags: [value >= 100 ? "completed" : n > 0 ? "in-progress" : "not-started"],
      tagline: access.pro.has(c.slug) ? "Pro" : "Free",
      progress: { value, left: value >= 100 ? "Finished" : `${c.lessons.length - n} ${c.lessons.length - n === 1 ? "lesson" : "lessons"} left` },
    };
  });

  return (
    <div className="et-page">
      <PageHead title="My courses" sub={`${mine.length} course${mine.length === 1 ? "" : "s"} in your library. Pick up where you left off.`} />
      <CourseTiles
        tiles={tiles}
        filters={[
          { key: "in-progress", label: "In progress" },
          { key: "not-started", label: "Not started" },
          { key: "completed", label: "Completed" },
                  ]}
        empty={
          <section className="et-card">
            <Empty title="No courses yet" action={{ href: "/courses", label: "See the free courses" }}>
              Start any free course and it appears here with your progress.
            </Empty>
          </section>
        }
      />
    </div>
  );
}
