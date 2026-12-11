"use server";
import { refresh, updateTag } from "next/cache";
import { audit, requireAdmin } from "@/lib/admin";
import { merge, type Data } from "@/lib/site-content/fields";
import { isPageId, PAGES } from "@/lib/site-content/pages";

// Admin > Website pages. Saves only the fields that differ from the original wording, so later changes to the
// defaults still show where nothing was edited. Every save refreshes the cached wording (tag "content").

const LIMIT = 60000;

function clean(id: keyof typeof PAGES, input: unknown): Data {
  const raw = (input && typeof input === "object" ? input : {}) as Data;
  const merged = merge(PAGES[id], raw);
  const out: Data = {};
  for (const s of PAGES[id].sections)
    for (const f of s.fields) {
      let v = merged[f.key];
      if (typeof v === "string") v = v.replace(/\r\n/g, "\n").slice(0, LIMIT);
      else if (f.type === "list") v = (v as string[]).map((x) => x.trim()).filter(Boolean).slice(0, 100);
      else if (f.type === "items")
        v = (v as Record<string, string>[]).slice(0, 100).map((it) =>
          Object.fromEntries((f.sub ?? []).map((sf) => [sf.key, String(it[sf.key] ?? "").replace(/\r\n/g, "\n").slice(0, 8000)])),
        );
      if (JSON.stringify(v) !== JSON.stringify(f.def)) out[f.key] = v;
    }
  return out;
}

function changed() {
  updateTag("content");
  refresh();
}

export async function savePage(id: string, json: string): Promise<{ ok?: string; error?: string }> {
  const { admin, db } = await requireAdmin("pages");
  if (!isPageId(id)) return { error: "Unknown page." };
  let parsed: unknown;
  try {
    parsed = JSON.parse(json);
  } catch {
    return { error: "Couldn't read the changes. Reload and try again." };
  }
  const data = clean(id, parsed);
  const { error } = await db.from("site_content").upsert({ page: id, data, updated_at: new Date().toISOString(), updated_by: admin.id });
  if (error) return { error: "Couldn't save. Please try again." };
  await audit(admin.id, "site_content.save", { type: "page", id }, { fields: Object.keys(data).length });
  changed();
  return { ok: "Saved. The page shows the new wording now." };
}

export async function resetPage(id: string): Promise<{ ok?: string; error?: string }> {
  const { admin, db } = await requireAdmin("pages");
  if (!isPageId(id)) return { error: "Unknown page." };
  const { error } = await db.from("site_content").delete().eq("page", id);
  if (error) return { error: "Couldn't restore. Please try again." };
  await audit(admin.id, "site_content.reset", { type: "page", id });
  changed();
  return { ok: "Restored the original wording." };
}
