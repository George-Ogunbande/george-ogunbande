import Link from "next/link";
import { BookOpen, BookText, CheckCircle2 } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { ClearCart } from "@/app/(public)/checkout/complete/ClearCart";
import { Suspense } from "react";

export const metadata = { title: "Payment received" };

export default function CheckoutDoneInApp() {
  return (
    <div className="et-page">
      <ClearCart />
      <section className="et-card et-card-pad et-checkout-done-app">
        <span className="et-cta-icon is-ok">
          <CheckCircle2 size={26} />
        </span>
        <h1>Payment received. You&apos;re in!</h1>
        <Suspense fallback={<p>We&apos;ve emailed your receipt.</p>}>
          <Receipt />
        </Suspense>
        <div className="et-home-ctas">
          <Link href="/library/books" className="et-btn et-btn-primary">
            <BookText size={16} /> My books
          </Link>
          <Link href="/library/courses" className="et-btn et-btn-ghost">
            <BookOpen size={16} /> My courses
          </Link>
        </div>
      </section>
    </div>
  );
}

async function Receipt() {
  const user = await getCurrentUser();
  return (
    <p>
      Your receipt is on its way to <b>{user.email}</b>. Everything you bought is ready in your account. Printed copies show their delivery status under My books.
    </p>
  );
}
