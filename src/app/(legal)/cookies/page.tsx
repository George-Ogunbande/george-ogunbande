import { Doc } from "@/components/Rich";
import { pageContent } from "@/lib/site-content/server";
import { LEGAL_ADDRESS, legalDetails } from "../details";

export const metadata = { title: "Cookie Policy", description: "The cookies and browser storage georgeogunbande.com uses, what each one does, how long it lasts and how to change your choice." };

// Wording from Admin > Website pages > Cookie Policy (written from the 18 December 2026 website and privacy audit).
// A starting point, not legal advice: have a lawyer review it.
export default async function Page() {
  const [{ name, host, contact }, c] = await Promise.all([legalDetails(), pageContent("cookies")]);
  return (
    <article>
      <h1>Cookie Policy</h1>
      <p className="et-legal-date">Effective date: {c.t("effective")}</p>
      <Doc text={c.t("body")} vars={{ name, site: host, email: contact, address: LEGAL_ADDRESS }} />
    </article>
  );
}
