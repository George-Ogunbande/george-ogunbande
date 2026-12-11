"use client";
import { useSyncExternalStore } from "react";

const noop = () => () => {};
import { VideoEmbed } from "@/components/academy/VideoEmbed";
import { BrandLogo } from "@/components/brand/BrandLogo";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Moon, Sun } from "lucide-react";
import { useTheme, writeTheme } from "@/lib/theme";
import { useBrand } from "@/components/brand/BrandProvider";

// Phones: sign-in and sign-up fit on one screen, with the logo and a few floating faces on top (no big hero).
const COMPACT = ["/login", "/signup"];
const FACES = ["/avatars/02.svg", "/avatars/08.svg", "/avatars/05.svg", "/avatars/04.svg"];

export function AuthFrame({
  children,
  title = "Get more customers. Learn it free.",
  body = "Short, practical courses for owner-run businesses. Every lesson is free, and your progress is saved.",
  badge,
  welcomeVideo,
}: {
  children: React.ReactNode;
  title?: string;
  body?: string;
  badge?: string;
  // Welcome video from Admin > Courses > Academy settings, on the learner sign-in and sign-up pages.
  welcomeVideo?: string | null;
}) {
  const { light } = useTheme();
  const brand = useBrand();
  const pathname = usePathname();
  const compact = COMPACT.includes(pathname);
  // Carries ?next= between sign-in and sign-up, so a learner who switches still lands back on their lesson.
  const search = useSyncExternalStore(
    noop,
    () => window.location.search,
    () => "",
  );
  const nextParam = new URLSearchParams(search).get("next");
  const keep = nextParam ? `?next=${encodeURIComponent(nextParam)}` : "";
  return (
    <div className={`et-auth${light ? " is-light" : ""}${compact ? " is-compact" : ""}`}>
      <aside className="et-auth-hero">
        <div className="et-auth-photo">
          <BrandLogo className="et-auth-logo" />
          <div className="et-auth-caption">
            <h2>{title}</h2>
            <p>{body}</p>
            {welcomeVideo && !badge && <VideoEmbed src={welcomeVideo} title="Welcome from George" className="et-auth-video" />}
          </div>
        </div>
      </aside>
      <section className="et-auth-panel">
        {compact && (
          <div className="et-auth-mtop">
            <Link href="/" aria-label={brand.name}>
              <BrandLogo className="et-auth-mtop-logo" />
            </Link>
            <div className="et-auth-faces" aria-hidden="true">
              {FACES.map((src, i) => (
                <img key={src} src={src} alt="" className={`is-${i}`} />
              ))}
            </div>
          </div>
        )}
        <header className="et-auth-top">
          {/* Phones don't show the photo side, so the logo sits here (and leads back to the website). */}
          <Link href="/" className="et-auth-mlogo" aria-label={brand.name}>
            <BrandLogo />
          </Link>
          <Link href="/" className="et-auth-back">← Back to site</Link>
          <button
            type="button"
            className="et-auth-theme"
            aria-label={light ? "Switch to dark mode" : "Switch to light mode"}
            onClick={() => writeTheme(!light)}
          >
            {light ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          {pathname === "/login" ? (
            <p className="et-auth-switch">
              New to {brand.name}? <Link href={`/signup${keep}`}>Create an account</Link>
            </p>
          ) : pathname === "/signup" ? (
            <p className="et-auth-switch">
              Already have an account? <Link href={`/login${keep}`}>Sign in</Link>
            </p>
          ) : (
            badge && (
              <span className="et-auth-badge">
                <span />
                {badge}
              </span>
            )
          )}
        </header>
        <div className="et-auth-main">{children}</div>
        {compact && (
          <p className="et-auth-malt">
            {pathname === "/login" ? (
              <>
                New to {brand.name}? <Link href={`/signup${keep}`}>Create an account</Link>
              </>
            ) : (
              <>
                Already have an account? <Link href={`/login${keep}`}>Sign in</Link>
              </>
            )}
          </p>
        )}
        <footer className="et-auth-foot">
          <span>© {brand.year} {brand.name}</span>
          <nav>
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/terms">Terms</Link>
          </nav>
        </footer>
      </section>
    </div>
  );
}
