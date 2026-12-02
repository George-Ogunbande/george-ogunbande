// Brand types and defaults, safe to import from client and server code.

export const FONTS = {
  geist: "Geist",
  inter: "Inter",
  dm_sans: "DM Sans",
  plus_jakarta: "Plus Jakarta Sans",
  manrope: "Manrope",
  poppins: "Poppins",
  helvetica: "Helvetica Neue",
} as const;
export type FontKey = keyof typeof FONTS;

export type Brand = {
  name: string;
  tagline: string;
  logoUrl: string | null;
  logoDarkUrl: string | null;
  iconUrl: string | null;
  accent: string;
  accentFg: string;
  // Page and panel color the dashboards tint from, and a second accent used where the brand color is too dark to show.
  surface: string;
  accent2: string;
  themeDefault: "light" | "dark";
  font: FontKey;
  emailFromName: string;
};

export const BRAND_DEFAULTS: Brand = {
  name: process.env.NEXT_PUBLIC_SITE_NAME || "George Ogunbande",
  tagline: "Books and courses to help you learn, grow and do your best work.",
  logoUrl: null,
  logoDarkUrl: null,
  iconUrl: null,
  accent: "#166534",
  accentFg: "#ffffff",
  surface: "#f5f1e8",
  accent2: "#dfb66c",
  themeDefault: "light",
  font: "geist",
  emailFromName: process.env.NEXT_PUBLIC_SITE_NAME || "George Ogunbande",
};

const HEX = /^#[0-9a-f]{6}$/i;
export const isHex = (v: string) => HEX.test(v);

// CSS variables every stylesheet reads (--brand, --brand-strong ...). Shades are mixed from the one accent color.
export function brandCss(b: Pick<Brand, "accent" | "accentFg" | "font"> & Partial<Pick<Brand, "surface" | "accent2">>) {
  const a = isHex(b.accent) ? b.accent : BRAND_DEFAULTS.accent;
  const fg = isHex(b.accentFg) ? b.accentFg : BRAND_DEFAULTS.accentFg;
  const surface = b.surface && isHex(b.surface) ? b.surface : BRAND_DEFAULTS.surface;
  const accent2 = b.accent2 && isHex(b.accent2) ? b.accent2 : BRAND_DEFAULTS.accent2;
  // Helvetica is a system font, so it has no next/font variable; the others are loaded in app/layout.tsx.
  const font = b.font === "helvetica" ? '"Helvetica Neue",Helvetica,Arial,sans-serif' : `var(--font-${b.font.replace("_", "-")})`;
  return `:root{--brand:${a};--brand-fg:${fg};--brand-strong:color-mix(in srgb,${a} 82%,#000);--brand-deep:color-mix(in srgb,${a} 55%,#000);--brand-soft:color-mix(in srgb,${a} 70%,#fff);--brand-pale:color-mix(in srgb,${a} 18%,#fff);--brand-surface:${surface};--brand-2:${accent2};--brand-font:${font}}`;
}
