// The public site address used in email links. No server-only imports, so templates can be rendered anywhere.
// On a Vercel production deploy, a missing or localhost NEXT_PUBLIC_SITE_URL falls back to the project's production
// domain, so the sitemap, robots file and social previews never point at localhost.
export const siteUrl = () => {
  const set = process.env.NEXT_PUBLIC_SITE_URL;
  const prod = process.env.VERCEL_ENV === "production" ? process.env.VERCEL_PROJECT_PRODUCTION_URL : undefined;
  const url = prod && (!set || /localhost|127\.0\.0\.1/.test(set)) ? `https://${prod}` : set || "http://localhost:3000";
  return url.replace(/\/$/, "");
};

// The site address without https://, for showing links like yourschool.com/@ada.
export const siteHost = () => siteUrl().replace(/^https?:\/\//, "");

// Where email images (logo, banners) are loaded from. Always the live site, even in local development: inboxes and
// the drag-and-drop editor (which runs on Unlayer's domain) can't load images from localhost.
export const assetUrl = () => (process.env.EMAIL_ASSET_URL || siteUrl()).replace(/\/$/, "");
