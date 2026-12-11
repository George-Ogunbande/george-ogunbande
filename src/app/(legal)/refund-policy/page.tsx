import { LEGAL_EFFECTIVE, legalDetails } from "../details";

export const metadata = { title: "Refund Policy", description: "When you can get your money back for workshops, courses, books and services from George Ogunbande." };

// Draft refund rules from the Website Launch Fix Kit. George to confirm the windows before relying on them.
const RULES: [string, string][] = [
  ["Free workshop", "Free, so nothing to refund."],
  ["Workshop VIP Pass", "Full refund if you ask within 7 days of buying."],
  [
    "Courses, Pro and All-Access (including the 5-Day Client Engine)",
    "Full refund within 14 days of buying, as long as you have completed less than 30% of the lessons and have not attended a live session or received a certificate. You can cancel an All-Access subscription at any time; it then stops at the end of the period you paid for.",
  ],
  ["E-books and digital downloads", "Because they can be kept once downloaded, they are not refundable unless the file is faulty or not as described. We'll fix or replace it first."],
  [
    "Printed books",
    "Return an unused copy within 30 days for a refund of the book price; return shipping is paid by you. If a book arrives damaged or wrong, tell us within 14 days with a photo and we'll replace it free.",
  ],
  ["Preorders and waitlist orders", "Full refund any time before your order ships."],
  ["Consulting, coaching, the Client Engine Install and speaking", "Governed by the deposit and cancellation terms in your written agreement."],
];

export default async function RefundPolicyPage() {
  const { contact } = await legalDetails();
  return (
    <article>
      <h1>Refund Policy</h1>
      <p className="et-legal-date">Effective date: {LEGAL_EFFECTIVE}</p>
      <p>
        We want you to be happy with what you buy. This policy explains when you can get your money back. To ask for a refund, email <a href={`mailto:${contact}`}>{contact}</a>{" "}
        with the email you used to buy and your receipt. We reply within two working days.
      </p>

      <table className="et-legal-table">
        <thead>
          <tr>
            <th scope="col">What you bought</th>
            <th scope="col">Refund rule</th>
          </tr>
        </thead>
        <tbody>
          {RULES.map(([what, rule]) => (
            <tr key={what}>
              <td>{what}</td>
              <td>{rule}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <h2>How refunds are paid</h2>
      <p>
        Approved refunds go back to the original card through Stripe, in the amount you paid. Your bank usually shows it within 5 to 10 business days. Once a refund is made,
        access to the related course, replay or download is removed.
      </p>

      <h2>Not eligible</h2>
      <ul>
        <li>Requests made after the windows above, unless the item was faulty or not as described.</li>
        <li>Accounts suspended for sharing, copying or reselling content.</li>
        <li>Repeated requests that suggest the policy is being misused.</li>
      </ul>

      <h2>Your legal rights</h2>
      <p>This policy does not limit any rights you have under Alberta or Canadian consumer protection law.</p>
    </article>
  );
}
