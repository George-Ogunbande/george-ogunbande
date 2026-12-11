// Fixed links for George's public pages. The wording itself is edited in Admin > Website pages
// (src/lib/site-content/pages.ts).

export const EMAIL = "info@georgeogunbande.com";
export const mail = (subject: string) => `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}`;

// Social profiles. Kept here (not in PublicFrame, a client file) so server pages can use them too.
export const LINKEDIN = "https://www.linkedin.com/in/george-ogunbande-ahrp-66b03525/";
export const INSTAGRAM = "https://www.instagram.com/georgerocker/";
