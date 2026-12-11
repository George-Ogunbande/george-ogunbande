import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import "./(app)/app.css";
import { PublicFrame } from "./(public)/PublicFrame";
import { Rich } from "@/components/Rich";
import { pageContent } from "@/lib/site-content/server";

export const metadata = { title: "Page not found", robots: { index: false } };

export default async function NotFound() {
  const c = await pageContent("shared");
  return (
    <PublicFrame footerText={{ tagline: c.t("footerTagline"), chip1: <Rich text={c.t("footerChip1")} />, chip2: c.t("footerChip2"), chip3: c.t("footerChip3") }}>
      <section className="et-mkt-hero et-mkt-404">
        <span className="et-cta-icon">
          <Compass size={24} />
        </span>
        <h1>We couldn&apos;t find that page.</h1>
        <p>The link may be old, or the page may have moved. Head back home, or join George&apos;s free Client Engine workshop.</p>
        <div className="et-home-ctas">
          <Link href="/" className="et-btn et-btn-primary et-home-btn">
            Go home <ArrowRight size={16} />
          </Link>
          <Link href="/client-engine" className="et-btn et-btn-ghost et-home-btn">
            Free workshop
          </Link>
          <Link href="/courses" className="et-btn et-btn-ghost et-home-btn">
            Free courses
          </Link>
        </div>
      </section>
    </PublicFrame>
  );
}
