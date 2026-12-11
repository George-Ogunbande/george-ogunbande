import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { createAdminClient } from "@/lib/supabase/admin";
import { merge, reader, type Data } from "./fields";
import { PAGES, type PageId } from "./pages";

// Saved wording for every page, cached. Admin > Website pages calls updateTag("content") on every save.
async function savedAll(): Promise<Record<string, Data>> {
  "use cache";
  cacheTag("content");
  cacheLife("hours");
  return loadSaved();
}

export async function loadSaved(): Promise<Record<string, Data>> {
  const { data } = await createAdminClient().from("site_content").select("page, data");
  return Object.fromEntries((data ?? []).map((r) => [r.page, (r.data ?? {}) as Data]));
}

export async function getPageData(id: PageId): Promise<Data> {
  const saved = await savedAll().catch(() => ({}) as Record<string, Data>);
  return merge(PAGES[id], saved[id]);
}

// The wording of one page, with t() for text, l() for lists and i() for cards.
export async function pageContent(id: PageId) {
  return reader(await getPageData(id));
}
