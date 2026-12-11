import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import "./(app)/app.css";
import { PublicFrame } from "./(public)/PublicFrame";

export const metadata = { title: "Page not found", robots: { index: false } };

export default function NotFound() {
  return (
    <PublicFrame>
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
