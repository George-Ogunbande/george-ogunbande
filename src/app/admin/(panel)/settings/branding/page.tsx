import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { BRAND_DEFAULTS, FONTS, type FontKey } from "@/lib/brand-shared";
import { BrandingForm } from "./BrandingForm";

export const metadata = { title: "Branding" };

// The school's name, logos, colors, font and default theme. Every page reads these (lib/brand.ts).
export default async function BrandingSettings() {
  const { admin, db } = await requireAdmin("settings");
  if (!admin.isSuper) redirect("/admin/settings");
  // "*" so this page still opens before migration 0005 (surface_color, accent_2) has been applied.
  const { data: row } = await db.from("platform_settings").select("*").single();
  const s = row as (typeof row & { surface_color?: string | null; accent_2?: string | null }) | null;
  return (
    <BrandingForm
      initial={{
        name: s?.site_name ?? BRAND_DEFAULTS.name,
        tagline: s?.tagline ?? "",
        emailFromName: s?.email_from_name ?? "",
        logoUrl: s?.logo_url ?? null,
        logoDarkUrl: s?.logo_dark_url ?? null,
        iconUrl: s?.icon_url ?? null,
        accent: s?.accent_color ?? BRAND_DEFAULTS.accent,
        accentFg: s?.accent_fg ?? BRAND_DEFAULTS.accentFg,
        surface: s?.surface_color ?? BRAND_DEFAULTS.surface,
        accent2: s?.accent_2 ?? BRAND_DEFAULTS.accent2,
        themeDefault: s?.theme_default === "dark" ? "dark" : "light",
        font: ((s?.font as FontKey) in FONTS ? s?.font : "geist") as FontKey,
      }}
    />
  );
}
