import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { requireAdmin } from "@/lib/admin";
import { loadSaved } from "@/lib/site-content/server";
import { PAGE_IDS, PAGES } from "@/lib/site-content/pages";

export const metadata = { title: "Website pages" };

// Admin > Website pages: the wording of every public page. Courses and books have their own screens.
export default async function WebsitePages() {
  await requireAdmin("pages");
  const saved = await loadSaved();
  return (
    <div className="et-page">
      <div className="et-page-head">
        <div>
          <h1>Website pages</h1>
          <p className="et-muted">Change the wording on any page of the site. Saves show on the live site straight away.</p>
        </div>
      </div>
      <div className="et-card et-table-wrap">
        <table className="et-table">
          <thead>
            <tr>
              <th>Page</th>
              <th>Address</th>
              <th>Edited fields</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {PAGE_IDS.map((id) => {
              const p = PAGES[id];
              const n = Object.keys(saved[id] ?? {}).length;
              return (
                <tr key={id}>
                  <td>
                    <Link href={`/admin/pages/${id}`}>
                      <b>{p.label}</b>
                    </Link>
                    {"note" in p && p.note && id !== "privacy" && id !== "terms" && id !== "refunds" && (
                      <div className="et-muted" style={{ fontSize: 12.5, maxWidth: 520 }}>
                        {p.note}
                      </div>
                    )}
                  </td>
                  <td className="et-muted">{id === "shared" ? "Several pages" : p.path}</td>
                  <td>{n ? n : <span className="et-muted">Original wording</span>}</td>
                  <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                    <Link href={`/admin/pages/${id}`} className="et-btn et-btn-ghost et-btn-sm">
                      Edit
                    </Link>{" "}
                    {id !== "shared" && (
                      <a href={p.path} target="_blank" rel="noopener noreferrer" className="et-btn et-btn-ghost et-btn-sm" aria-label={`View ${p.label}`}>
                        <ArrowUpRight size={14} />
                      </a>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
