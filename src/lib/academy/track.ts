import { allows } from "@/lib/consent";

// Browser-side tracking for the academy and funnels: first-touch UTM tags (which reel brought someone) and Meta Pixel
// events. Safe to call anywhere on the client; does nothing on the server or when the pixel isn't installed.

type Fbq = (cmd: "track" | "trackCustom", event: string, params?: Record<string, unknown>) => void;

export const UTM_COOKIE = "gx_utm";
const KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"] as const;

// Keeps the first UTM tags a visitor arrived with for 90 days. Later visits without tags don't overwrite them.
export function captureUtm() {
  if (typeof window === "undefined") return;
  if (document.cookie.split("; ").some((c) => c.startsWith(`${UTM_COOKIE}=`))) return;
  const params = new URLSearchParams(window.location.search);
  const utm: Record<string, string> = {};
  for (const k of KEYS) {
    const v = params.get(k);
    if (v) utm[k] = v.slice(0, 100);
  }
  if (!Object.keys(utm).length) return;
  utm.landing = window.location.pathname.slice(0, 200);
  document.cookie = `${UTM_COOKIE}=${encodeURIComponent(JSON.stringify(utm))}; path=/; max-age=${60 * 60 * 24 * 90}; samesite=lax`;
}

export function readUtm(): Record<string, string> | null {
  if (typeof document === "undefined") return null;
  const raw = document.cookie.split("; ").find((c) => c.startsWith(`${UTM_COOKIE}=`));
  if (!raw) return null;
  try {
    return JSON.parse(decodeURIComponent(raw.slice(UTM_COOKIE.length + 1)));
  } catch {
    return null;
  }
}

// Meta Pixel standard events: "Lead" on a free sign-up or waitlist join, "Purchase" on a paid checkout.
export function track(event: "Lead" | "Purchase" | "CompleteRegistration", params?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  const fbq = (window as unknown as { fbq?: Fbq }).fbq;
  if (fbq && allows("advertising")) fbq("track", event, params);
}
