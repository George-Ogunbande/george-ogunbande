import { CourseTiles } from "@/components/dash/CourseTiles";
import { BookGrid } from "@/components/market/BookGrid";
import { getBooks } from "@/lib/data/books";
import { Empty, PageHead } from "@/components/dash/ui";
import { catalogTile } from "@/lib/course-tiles";
import { getCatalog, getMyCourses, getSavedIds } from "@/lib/data/learn";
import { getRecommendations } from "@/lib/data/recommend";

export const metadata = { title: "Browse" };

export default async function Browse() {
  const [catalog, mine, savedIds, recommended, books] = await Promise.all([getCatalog(), getMyCourses(), getSavedIds(), getRecommendations(12), getBooks()]);
  // "For you" only lists courses the ranking actually matched to the learner.
  const reasons = new Map(recommended.filter((c) => c.reason).map((c) => [c.id, c.reason]));
  const forYou = new Set(reasons.keys());
  const myCourses = new Map(mine.map((c) => [c.id, c]));
  const tiles = catalog.map((c) => catalogTile({ ...c, reason: reasons.get(c.id) ?? null }, myCourses, savedIds, forYou));

  return (
    <div className="et-page">
      <PageHead title="Browse" sub="Books and courses, ready to buy." />
      {books.length > 0 && (
        <section>
          <h2 style={{ fontSize: 16, fontWeight: 600, margin: "0 0 12px" }}>Books</h2>
          <BookGrid books={books} basePath="/library/browse/books" list />
        </section>
      )}
      {catalog.length > 0 && <h2 style={{ fontSize: 16, fontWeight: 600, margin: "0 0 12px" }}>Courses</h2>}
      <CourseTiles
        tiles={tiles}
        filters={[
          ...(forYou.size ? [{ key: "for-you", label: "For you" }] : []),
          { key: "beginner", label: "Beginner" },
          { key: "intermediate", label: "Intermediate" },
          { key: "advanced", label: "Advanced" },
        ]}
        empty={
          <section className="et-card">
            <Empty title={books.length ? "No courses yet" : "Nothing to browse yet"}>New books and courses are on the way. Check back soon.</Empty>
          </section>
        }
      />
    </div>
  );
}
