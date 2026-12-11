import Link from "next/link";
import { requireAdmin } from "@/lib/admin";
import { loadAcademy } from "@/lib/academy/content";
import { SettingsForm } from "./SettingsForm";

export const metadata = { title: "Course prices and videos" };

export default async function AcademySettings() {
  await requireAdmin("courses");
  const { prices, videos, program } = await loadAcademy();
  return (
    <div className="et-page">
      <div className="et-page-head">
        <div>
          <Link href="/admin/courses" className="et-muted">← Courses</Link>
          <h1>Prices and videos</h1>
          <p className="et-muted">Prices are in Canadian dollars and are charged through Stripe exactly as set here.</p>
        </div>
      </div>
      <SettingsForm prices={prices} videos={videos} programTitle={program.title} />
    </div>
  );
}
