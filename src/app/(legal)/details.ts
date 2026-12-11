import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { getBrand } from "@/lib/brand";
import { getPlatformSettings } from "@/lib/platform";
import { siteHost } from "@/lib/email/site";

// Shown at the top of each legal page. Change it whenever the wording changes.
export const LEGAL_EFFECTIVE = "December 11, 2026";
// CASL and PIPA want a mailing address. Add the street or P.O. box here when George confirms it.
export const LEGAL_ADDRESS = "Edmonton, Alberta, Canada";

// Business name, web address and contact email for the legal pages.
export async function legalDetails() {
  "use cache";
  cacheTag("brand");
  cacheLife("days");
  const [brand, platform] = await Promise.all([getBrand(), getPlatformSettings()]);
  return { name: brand.name, host: siteHost(), contact: platform.supportEmail || process.env.CONTACT_INBOX || "info@georgeogunbande.com" };
}
