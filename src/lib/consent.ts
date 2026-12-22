// Cookie consent, shared by the banner and every optional tracker. Essential cookies always run; analytics
// (visit counts, campaign links, blog view counts) and advertising (Meta Pixel) stay off until the visitor allows them.
// The choice lives in the first-party gx_consent cookie for 12 months, so the server can read it too.

export type Consent = { analytics: boolean; advertising: boolean; at: string };
export const CONSENT_COOKIE = "gx_consent";
export const CONSENT_EVENT = "gx-consent-change";
export const OPEN_SETTINGS_EVENT = "gx-open-cookie-settings";
const MAX_AGE = 60 * 60 * 24 * 365;

// Reads a gx_consent value ("a1.m0.2026-12-19") from the server or the browser.
export function parseConsent(raw: string | undefined | null): Consent | null {
  if (!raw) return null;
  const m = decodeURIComponent(raw).match(/^a([01])\.m([01])\.(.+)$/);
  return m ? { analytics: m[1] === "1", advertising: m[2] === "1", at: m[3] } : null;
}

export function readConsent(): Consent | null {
  if (typeof document === "undefined") return null;
  const raw = document.cookie.split("; ").find((c) => c.startsWith(`${CONSENT_COOKIE}=`));
  return parseConsent(raw?.slice(CONSENT_COOKIE.length + 1));
}

export const allows = (kind: "analytics" | "advertising") => readConsent()?.[kind] === true;

const expire = (name: string) => {
  const host = location.hostname;
  for (const domain of ["", `; domain=${host}`, `; domain=.${host.replace(/^www\./, "")}`]) {
    document.cookie = `${name}=; path=/; max-age=0${domain}`;
  }
};

// Saves the choice and removes the optional cookies the visitor has just turned off.
export function saveConsent(analytics: boolean, advertising: boolean) {
  const at = new Date().toISOString().slice(0, 10);
  const secure = location.protocol === "https:" ? "; secure" : "";
  document.cookie = `${CONSENT_COOKIE}=a${analytics ? 1 : 0}.m${advertising ? 1 : 0}.${at}; path=/; max-age=${MAX_AGE}; samesite=lax${secure}`;
  if (!analytics) {
    expire("gx_utm");
    // et_vid and et_sid are httpOnly, so the server clears them.
    fetch("/api/t", { method: "DELETE", keepalive: true }).catch(() => {});
  }
  if (!advertising) {
    expire("_fbp");
    expire("_fbc");
    const fbq = (window as unknown as { fbq?: (cmd: string, v: string) => void }).fbq;
    if (fbq) fbq("consent", "revoke");
  }
  window.dispatchEvent(new CustomEvent(CONSENT_EVENT, { detail: { analytics, advertising, at } }));
}

export const openCookieSettings = () => window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT));
