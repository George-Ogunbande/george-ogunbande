import Link from "next/link";
import { LEGAL_EFFECTIVE, legalDetails } from "../details";

export const metadata = { title: "Terms of Use", description: "The terms for using georgeogunbande.com and the books, courses, workshops and services offered there." };

// Plain-language draft (Alberta law), from the Website Launch Fix Kit. A starting point, not legal advice.
export default async function TermsPage() {
  const { name, host, contact } = await legalDetails();
  return (
    <article>
      <h1>Terms of Use</h1>
      <p className="et-legal-date">Effective date: {LEGAL_EFFECTIVE}</p>

      <p>
        These terms apply to your use of {host} and anything you buy or sign up for through it, run by {name} (&quot;we&quot;, &quot;us&quot;) of Edmonton, Alberta. By using
        the site, you agree to these terms and our <Link href="/privacy">Privacy Policy</Link>.
      </p>

      <h2>1. Using the site</h2>
      <p>
        You may use the site for your own personal or business purposes. Don&apos;t misuse it: no attempts to break or overload it, scrape it, get around its security, or use it
        for anything unlawful. You must be 18 or older to make a purchase, or have a parent or guardian&apos;s permission.
      </p>

      <h2>2. Accounts</h2>
      <p>
        If you create an account, keep your login details private and give accurate information. You are responsible for activity on your account. Tell us right away if you
        think someone else has accessed it.
      </p>

      <h2>3. Books, courses and workshop materials</h2>
      <p>
        When you buy or receive a book, course, template, replay or other material, you get a personal, non-transferable licence to use it for yourself or your own business. You
        may not copy, resell, share your login, record or publicly distribute it without our written permission. All content on the site, including the Small Money Big Brand
        frameworks, belongs to {name}.
      </p>

      <h2>4. Prices and payments</h2>
      <p>
        Prices are shown in Canadian dollars and do not include applicable taxes or delivery unless stated. Payments are processed by Stripe. Access is given, or orders are sent,
        once the payment is confirmed. We may change prices at any time, but a change won&apos;t affect an order you have already paid for. All-Access subscriptions renew
        automatically each month or year until you cancel; you can cancel at any time and keep access until the end of the period you paid for.
      </p>

      <h2>5. Consulting, coaching and speaking</h2>
      <p>
        Consulting, done-with-you programs (such as the Client Engine Install) and speaking engagements are governed by the written proposal or agreement we send you. If that
        agreement conflicts with these terms, the agreement applies.
      </p>

      <h2>6. Refunds</h2>
      <p>
        Refunds follow our <Link href="/refund-policy">Refund Policy</Link>.
      </p>

      <h2>7. No guaranteed results</h2>
      <p>
        Our books, workshops, courses and services share practical frameworks and examples. Results depend on your business, your market and how you apply the material, so we
        cannot guarantee any particular income, sales or outcome. Nothing on the site is legal, tax or financial advice.
      </p>

      <h2>8. Third-party tools</h2>
      <p>We may recommend or link to other tools and websites. We are not responsible for their content, products or policies.</p>

      <h2>9. Limitation of liability</h2>
      <p>
        To the extent the law allows, we are not liable for indirect or consequential losses arising from your use of the site or our materials, and our total liability for any
        claim is limited to the amount you paid us for the product or service the claim relates to. Nothing in these terms limits rights you have under consumer protection law
        that cannot be waived.
      </p>

      <h2>10. Governing law</h2>
      <p>These terms are governed by the laws of the Province of Alberta and the federal laws of Canada that apply there.</p>

      <h2>11. Changes and contact</h2>
      <p>
        We may update these terms; the date above shows the latest version. Questions: <a href={`mailto:${contact}`}>{contact}</a>.
      </p>
    </article>
  );
}
