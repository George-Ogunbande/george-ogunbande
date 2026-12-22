import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { siteUrl } from "@/lib/email/site";
import { liveCourses } from "@/lib/academy/content";

const STATIC = ["", "/client-engine", "/books", "/courses", "/scorecard", "/about", "/consulting", "/speaking", "/free-chapter", "/help", "/book", "/contact", "/privacy", "/terms", "/refund-policy", "/cookies", "/accessibility"];

// Every public page: the fixed ones plus live academy courses, books and blog posts.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const db = createAdminClient();
  const base = siteUrl();
  const [{ data: books }, { data: posts }] = await Promise.all([
    db.from("books").select("slug, updated_at").eq("status", "published"),
    db.from("blog_posts").select("slug, updated_at").neq("status", "draft").lte("published_at", new Date().toISOString()),
  ]);
  return [
    ...STATIC.map((p) => ({ url: `${base}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.6 })),
    ...(await liveCourses()).map((c) => ({ url: `${base}/courses/${c.slug}`, priority: 0.8 })),
    ...(books ?? []).map((b) => ({ url: `${base}/books/${b.slug}`, lastModified: b.updated_at, priority: 0.8 })),
    ...(posts ?? []).map((p) => ({ url: `${base}/blog/${p.slug}`, lastModified: p.updated_at, priority: 0.5 })),
  ];
}
