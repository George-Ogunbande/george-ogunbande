// The public site address used in email links. No server-only imports, so templates can be rendered anywhere.
// On a Vercel production deploy, a missing or localhost NEXT_PUBLIC_SITE_URL falls back to the project's production
// domain, so the sitemap, robots file and social previews never point at localhost.
export const siteUrl = () => {
  const set = process.env.NEXT_PUBLIC_SITE_URL;
  const prod = process.env.VERCEL_ENV === "production" ? process.env.VERCEL_PROJECT_PRODUCTION_URL : undefined;
  const url = prod && (!set || /localhost|127\.0\.0\.1/.test(set)) ? `https://${prod}` : set || "http://localhost:3000";
  return url.replace(/\/$/, "");
};

// George's business mailing address. Canada's anti-spam law (CASL) needs it on every consent request and every
// marketing email, so it's in the footer of every email, the workshop consent line and the legal pages.
export const MAILING_ADDRESS = "2415 Chokecherry Link SW, Edmonton, AB T6X 2M8, Canada";

// The site address without https://, for showing links like yourschool.com/@ada.
export const siteHost = () => siteUrl().replace(/^https?:\/\//, "");

// Where email images (logo, banners) are loaded from. Always the live site, even in local development: inboxes and
// the drag-and-drop editor (which runs on Unlayer's domain) can't load images from localhost.
export const assetUrl = () => (process.env.EMAIL_ASSET_URL || siteUrl()).replace(/\/$/, "");
