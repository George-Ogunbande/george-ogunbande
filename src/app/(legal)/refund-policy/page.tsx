import { Doc, DocLine } from "@/components/Rich";
import { pageContent } from "@/lib/site-content/server";
import { LEGAL_ADDRESS, legalDetails } from "../details";

export const metadata = { title: "Refund Policy", description: "When you can get your money back for workshops, courses, books and services from George Ogunbande." };

// Wording and refund rules from Admin > Website pages > Refund Policy (first written from the Website Launch Fix Kit).
export default async function RefundPolicyPage() {
  const [{ name, host, contact }, c] = await Promise.all([legalDetails(), pageContent("refunds")]);
  const vars = { name, site: host, email: contact, address: LEGAL_ADDRESS };
  return (
    <article>
      <h1>Refund Policy</h1>
      <p className="et-legal-date">Effective date: {c.t("effective")}</p>
      <p>
        <DocLine text={c.t("intro")} vars={vars} />
      </p>

      <table className="et-legal-table">
        <thead>
          <tr>
            <th scope="col">What you bought</th>
            <th scope="col">Refund rule</th>
          </tr>
        </thead>
        <tbody>
          {c.i("rules").map((r, i) => (
            <tr key={i}>
              <td>{r.what}</td>
              <td>
                <DocLine text={r.rule} vars={vars} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <Doc text={c.t("body")} vars={vars} />
    </article>
  );
}
