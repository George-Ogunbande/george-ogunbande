import Link from "next/link";
import { LEGAL_ADDRESS, LEGAL_EFFECTIVE, legalDetails } from "../details";

export const metadata = { title: "Privacy Policy", description: "How George Ogunbande collects, uses and protects personal information, in line with Alberta's PIPA and Canada's anti-spam law." };

// Plain-language draft for a sole business owner in Edmonton (Alberta PIPA, CASL), from the Website Launch Fix Kit.
// A starting point, not legal advice: have a lawyer review it.
export default async function PrivacyPage() {
  const { name, host, contact } = await legalDetails();
  return (
    <article>
      <h1>Privacy Policy</h1>
      <p className="et-legal-date">Effective date: {LEGAL_EFFECTIVE}</p>

      <p>
        This policy explains how {name} (&quot;we&quot;, &quot;us&quot;) collects, uses and protects personal information through {host} and the services offered there, including
        books, workshops, courses, consulting and speaking. We are based in Edmonton, Alberta, and handle personal information in line with Alberta&apos;s{" "}
        <em>Personal Information Protection Act</em> (PIPA) and other Canadian laws that apply.
      </p>

      <h2>1. What we collect</h2>
      <ul>
        <li>
          <strong>Contact details</strong> you give us: your name, email address and, if you choose, your mobile number.
        </li>
        <li>
          <strong>Workshop registration details:</strong> your type of business and approximate monthly revenue, so we can tailor the content.
        </li>
        <li>
          <strong>Enquiries:</strong> what you tell us in a contact, booking or speaking request, such as your organization, event date, location and goals.
        </li>
        <li>
          <strong>Orders:</strong> what you bought, your delivery address for printed books, and a record of the payment. Card payments are processed by Stripe; we never see or
          store your full card number.
        </li>
        <li>
          <strong>Course activity</strong>, if you take a course: lessons completed and work you submit.
        </li>
        <li>
          <strong>Technical information:</strong> basic device, browser and usage data needed to run and secure the site.
        </li>
      </ul>

      <h2>2. Why we use it</h2>
      <ul>
        <li>To send what you asked for, such as the free chapter, workshop access and replays, course materials or a purchase.</li>
        <li>To reply to your enquiries and deliver consulting, speaking and coaching services.</li>
        <li>To process payments, refunds and deliveries.</li>
        <li>To send emails or texts about news, workshops and offers, only if you have opted in.</li>
        <li>To keep the site secure, prevent fraud and meet our legal obligations.</li>
      </ul>
      <p>We do not sell your personal information.</p>

      <h2>3. Consent and marketing messages</h2>
      <p>
        By submitting a form, you consent to us using your information for the purpose shown on that form. We only send marketing emails or texts if you have ticked a box to
        agree. Every marketing message identifies us and includes a way to unsubscribe, and we act on unsubscribe requests within 10 business days. You can withdraw consent at
        any time by unsubscribing or emailing us.
      </p>

      <h2>4. Who we share it with</h2>
      <p>
        We share personal information only with service providers that help us run the site and our services, and only what they need: website hosting (Vercel), database and
        accounts (Supabase), file storage (Cloudflare), payments (Stripe), online workshops (Zoom), email delivery (Resend) and, if we send you texts, our text-message provider.
        We may also disclose information where the law requires it.
      </p>

      <h2>5. Service providers outside Canada</h2>
      <p>
        Some of these providers store or process personal information outside Canada, mainly in the United States. While it is there, it may be subject to the laws of that
        country, including lawful requests from its authorities. You can ask us about how our providers outside Canada handle personal information by contacting us at the address
        in section 10.
      </p>

      <h2>6. Cookies</h2>
      <p>
        We use essential cookies to keep the site working, for example to remember your cart or keep you signed in. We also remember which link or advert brought you to the
        site, and we may use the Meta Pixel to measure how our Facebook and Instagram adverts perform (for example, whether someone who saw an advert later signed up). You can
        limit this through your browser settings or your Meta ad preferences.
      </p>

      <h2>7. How long we keep it</h2>
      <p>
        We keep personal information only as long as we reasonably need it for the purpose it was collected or for legal and business reasons, such as tax records. When it is no
        longer needed, we delete it or make it anonymous.
      </p>

      <h2>8. Security</h2>
      <p>
        We use reasonable safeguards to protect personal information, including encrypted connections, access limits and reputable providers. No system is completely secure, so
        please contact us right away if you think your information has been put at risk.
      </p>

      <h2>9. Your rights</h2>
      <p>
        You can ask to see the personal information we hold about you, ask us to correct it, or ask us to delete it where we are not required to keep it. We will respond within
        the time Alberta law allows, normally 45 days. If you are not satisfied with our answer, you can contact the Office of the Information and Privacy Commissioner of
        Alberta.
      </p>

      <h2>10. Contact</h2>
      <p>
        Questions or requests about privacy go to {name}, who is responsible for privacy at this business: <a href={`mailto:${contact}`}>{contact}</a> · {LEGAL_ADDRESS}.
      </p>

      <h2>11. Changes</h2>
      <p>If we make significant changes to this policy, we will update the date above and, where appropriate, let you know by email.</p>

      <p>
        See also our <Link href="/terms">Terms of Use</Link> and <Link href="/refund-policy">Refund Policy</Link>.
      </p>
    </article>
  );
}
