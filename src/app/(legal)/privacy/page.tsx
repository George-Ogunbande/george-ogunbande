import { Doc } from "@/components/Rich";
import { pageContent } from "@/lib/site-content/server";
import { LEGAL_ADDRESS, legalDetails } from "../details";

export const metadata = { title: "Privacy Policy", description: "How George Ogunbande collects, uses and protects personal information, in line with Alberta's PIPA and Canada's anti-spam law." };

// Wording from Admin > Website pages > Privacy Policy (first written from the Website Launch Fix Kit).
// A starting point, not legal advice: have a lawyer review it.
export default async function Page() {
  const [{ name, host, contact }, c] = await Promise.all([legalDetails(), pageContent("privacy")]);
  return (
    <article>
      <h1>Privacy Policy</h1>
      <p className="et-legal-date">Effective date: {c.t("effective")}</p>
      <Doc text={c.t("body")} vars={{ name, site: host, email: contact, address: LEGAL_ADDRESS }} />
    </article>
  );
}
