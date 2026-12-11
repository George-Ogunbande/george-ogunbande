import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { merge, type PageDef } from "@/lib/site-content/fields";
import { isPageId, PAGES } from "@/lib/site-content/pages";
import { loadSaved } from "@/lib/site-content/server";
import { PageEditor } from "../PageEditor";

export const metadata = { title: "Edit page" };

export default async function EditWebsitePage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdmin("pages");
  const { id } = await params;
  if (!isPageId(id)) notFound();
  const def: PageDef = PAGES[id];
  const saved = await loadSaved();
  return (
    <div className="et-page">
      <div className="et-page-head">
        <div>
          <Link href="/admin/pages" className="et-muted">
            ← Website pages
          </Link>
          <h1>{def.label}</h1>
          {def.note && <p className="et-muted" style={{ maxWidth: 760 }}>{def.note}</p>}
        </div>
      </div>
      <PageEditor id={id} def={def} initial={merge(def, saved[id])} />
    </div>
  );
}
