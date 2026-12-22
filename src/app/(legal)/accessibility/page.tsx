import { Doc } from "@/components/Rich";
import { pageContent } from "@/lib/site-content/server";
import { LEGAL_ADDRESS, legalDetails } from "../details";

export const metadata = { title: "Accessibility Statement", description: "How we make georgeogunbande.com usable for everyone, and how to tell us about a barrier." };

// Wording from Admin > Website pages > Accessibility Statement (written from the 18 December 2026 website and privacy audit).
// A starting point, not legal advice: have a lawyer review it.
export default async function Page() {
  const [{ name, host, contact }, c] = await Promise.all([legalDetails(), pageContent("accessibility")]);
  return (
    <article>
      <h1>Accessibility Statement</h1>
      <p className="et-legal-date">Effective date: {c.t("effective")}</p>
      <Doc text={c.t("body")} vars={{ name, site: host, email: contact, address: LEGAL_ADDRESS }} />
    </article>
  );
}
