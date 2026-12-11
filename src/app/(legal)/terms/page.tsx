import { Doc } from "@/components/Rich";
import { pageContent } from "@/lib/site-content/server";
import { LEGAL_ADDRESS, legalDetails } from "../details";

export const metadata = { title: "Terms of Use", description: "The terms for using georgeogunbande.com and the books, courses, workshops and services offered there." };

// Wording from Admin > Website pages > Terms of Use (first written from the Website Launch Fix Kit).
// A starting point, not legal advice: have a lawyer review it.
export default async function Page() {
  const [{ name, host, contact }, c] = await Promise.all([legalDetails(), pageContent("terms")]);
  return (
    <article>
      <h1>Terms of Use</h1>
      <p className="et-legal-date">Effective date: {c.t("effective")}</p>
      <Doc text={c.t("body")} vars={{ name, site: host, email: contact, address: LEGAL_ADDRESS }} />
    </article>
  );
}
