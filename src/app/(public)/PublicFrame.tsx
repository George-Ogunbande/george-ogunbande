"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import { CookieSettingsLink } from "@/components/consent/CookieConsent";
import Link from "next/link";
import { LINKEDIN, INSTAGRAM } from "./content";
import { usePathname } from "next/navigation";
import { ArrowRight, BookOpen, Briefcase, ChevronDown, Mail, MapPin, Menu, X } from "lucide-react";
import { FooterSubscribe } from "./FooterSubscribe";
import { CartButton } from "@/components/market/CartButton";
import { useBrand } from "@/components/brand/BrandProvider";
import "./author.css";

// Public pages: George's author site. The design is fixed to its cream, navy and gold palette (author.css), so the
// public side has no light/dark switch. Home-page sections are linked with /#anchors so they work from any page.
type NavLink = { href: string; label: string; note?: string; rule?: boolean };
type NavItem = NavLink | { label: string; children: NavLink[] };

// "rule" draws a divider above the link in the desktop dropdown.
const CLIENT_ENGINE: NavLink[] = [
  { href: "/client-engine", label: "Overview", note: "The growth methodology" },
  { href: "/scorecard", label: "Free Scorecard", note: "Discover your growth bottleneck" },
  { href: "/breakthrough", label: "Free Breakthrough Session", note: "30-minute qualified session" },
  { href: "/accelerator", label: "Client Engine Accelerator", note: "Six-week signature program" },
];

const WORK_WITH_ME: NavLink[] = [
  { href: "/work-with-me", label: "Overview", note: "Ways to work with George" },
  { href: "/speaking", label: "Speaking & Workshops", note: "Invite George to your event" },
  { href: "/consulting", label: "Business & HR Consulting", note: "People, systems and strategy" },
  { href: "/contact", label: "Contact George", note: "Discuss your project" },
];

// Insights (/blog) stays out of the menus until it has posts.
const NAV: NavItem[] = [
  { href: "/", label: "Home" },
  { label: "Client Engine", children: CLIENT_ENGINE },
  { href: "/books", label: "Books" },
  { label: "Work with me", children: WORK_WITH_ME },
  { href: "/about", label: "About" },
];

const EXPLORE: NavLink[] = [
  { href: "/client-engine", label: "Client Engine" },
  { href: "/books", label: "Books" },
  { href: "/courses", label: "Free courses" },
  { href: "/about", label: "About" },
];

const WORK: NavLink[] = [
  { href: "/scorecard", label: "Client Engine Scorecard" },
  { href: "/breakthrough", label: "Free breakthrough session" },
  { href: "/accelerator", label: "Client Engine Accelerator" },
  { href: "/speaking", label: "Speaking & workshops" },
  { href: "/consulting", label: "Business & HR consulting" },
  { href: "/contact", label: "Contact" },
];

export const CONTACT_EMAIL = "info@georgeogunbande.com";

export function AuthorMark({ light = false }: { light?: boolean }) {
  const brand = useBrand();
  return (
    <span className={`gx-mark${light ? " is-light" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={brand.logoUrl || "/author/logo.png"} alt="" />
      <span>
        <b>{brand.name.toUpperCase()}</b>
        <small>Author · Speaker · Systems Builder</small>
      </span>
    </span>
  );
}

type FooterText = { tagline: string; chip1: React.ReactNode; chip2: string; chip3: string };

export function PublicFrame({ children, footerLinks, footerText }: { children: React.ReactNode; footerLinks?: React.ReactNode; footerText: FooterText }) {
  const brand = useBrand();
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        menuButton.current?.focus();
      }
    };
    const onOutside = (e: PointerEvent) => {
      if (!header.current?.contains(e.target as Node)) setOpen(false);
    };
    const desktop = window.matchMedia("(min-width: 1001px)");
    const onResize = () => {
      if (desktop.matches) setOpen(false);
    };
    document.addEventListener("pointerdown", onOutside);
    desktop.addEventListener("change", onResize);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onOutside);
      desktop.removeEventListener("change", onResize);
    };
  }, [open]);

  return (
    <div className="et-app et-public is-light gx">
      <a href="#main" className="gx-skip">
        Skip to content
      </a>
      <header className="et-public-top" ref={header}>
        <div className="et-public-top-inner">
          <Link href="/" className="et-public-brand" aria-label="Home" onClick={() => setOpen(false)}>
            <AuthorMark />
          </Link>
          <nav className="et-public-nav" aria-label="Main">
            <Suspense fallback={<NavLinks />}>
              <ActiveNavLinks />
            </Suspense>
          </nav>
          <div className="et-public-actions">
            <CartButton />
            <Link href="/login" className="gx-login et-public-login">
              Log in
            </Link>
            <Suspense fallback={<HeaderCta />}>
              <ActiveHeaderCta />
            </Suspense>
            <button
              type="button"
              className="et-icon-btn et-public-burger"
              ref={menuButton}
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="et-public-menu"
              onClick={() => setOpen(!open)}
            >
              {open ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
          {open && (
            <nav
              id="et-public-menu"
              className="et-public-menu"
              aria-label="Menu"
              onBlur={(e) => {
                if (!header.current?.contains(e.relatedTarget)) setOpen(false);
              }}
            >
              <Link href="/scorecard" className="gx-menu-cta" onClick={() => setOpen(false)}>
                Free scorecard
              </Link>
              <p className="gx-menu-cta-note">12 questions · 2 minutes · free</p>
              <span className="et-public-menu-label">Menu</span>
              {NAV.flatMap((item) =>
                "children" in item
                  ? []
                  : [
                      <Link key={item.href} href={item.href} onClick={() => setOpen(false)}>
                        {item.label} <ArrowRight size={15} aria-hidden="true" />
                      </Link>,
                    ],
              )}
              {NAV.flatMap((item) =>
                "children" in item
                  ? [
                      <div key={item.label} className="gx-menu-group">
                        <span className="et-public-menu-label">{item.label}</span>
                        {item.children.map((l) => (
                          <Link key={l.href} href={l.href} onClick={() => setOpen(false)}>
                            {l.label} <ArrowRight size={15} aria-hidden="true" />
                          </Link>
                        ))}
                      </div>,
                    ]
                  : [],
              )}
            </nav>
          )}
        </div>
      </header>
      <main className="et-public-main" id="main">
        {children}
      </main>
      <footer className="gx-foot">
        <div className="gx-foot-card">
          <div className="gx-foot-cta">
            <span>Find your weakest system in 2 minutes.</span>
            <Link href="/scorecard" className="gx-btn gx-workshop">
              Take the free scorecard
            </Link>
          </div>
          <div className="gx-foot-cols">
            <div className="gx-foot-brand">
              <AuthorMark light />
              <p>{footerText.tagline}</p>
              <div className="gx-foot-social">
                <a href={LINKEDIN} target="_blank" rel="noopener noreferrer" aria-label="George on LinkedIn">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor" aria-hidden="true">
                    <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4v11.5H3V9.75Zm6.5 0h3.83v1.57h.05c.53-1 1.84-2.07 3.79-2.07 4.05 0 4.8 2.67 4.8 6.13v5.87h-4v-5.2c0-1.24-.02-2.84-1.73-2.84-1.73 0-2 1.35-2 2.75v5.29h-4V9.75Z" />
                  </svg>
                </a>
                <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer" aria-label="George on Instagram">
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <rect x="3" y="3" width="18" height="18" rx="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="0.6" fill="currentColor" />
                  </svg>
                </a>
                <a href={`mailto:${CONTACT_EMAIL}`} aria-label="Email George">
                  <Mail size={16} />
                </a>
              </div>
            </div>
            <nav aria-label="Explore">
              <b>Explore</b>
              {EXPLORE.map((l) => (
                <Link key={l.href} href={l.href}>
                  {l.label}
                </Link>
              ))}
            </nav>
            <nav aria-label="Work with George">
              <b>Work with George</b>
              {WORK.map((l) => (
                <Link key={l.href} href={l.href}>
                  {l.label}
                </Link>
              ))}
            </nav>
            <nav aria-label="Connect">
              <b>Connect</b>
              <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
              <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">
                LinkedIn
              </a>
              <a href={INSTAGRAM} target="_blank" rel="noopener noreferrer">
                Instagram
              </a>
              {footerLinks}
            </nav>
            <nav aria-label="Legal">
              <b>Legal</b>
              <Link href="/privacy">Privacy</Link>
              <Link href="/terms">Terms</Link>
              <Link href="/refund-policy">Refunds</Link>
              <Link href="/cookies">Cookies</Link>
              <Link href="/accessibility">Accessibility</Link>
              <CookieSettingsLink />
            </nav>
          </div>
          <div className="gx-foot-mid">
            <div className="gx-foot-chips">
              <span>
                <BookOpen size={14} /> {footerText.chip1}
              </span>
              <span>
                <Briefcase size={14} /> {footerText.chip2}
              </span>
              <span>
                <MapPin size={14} /> {footerText.chip3}
              </span>
            </div>
            <FooterSubscribe />
          </div>
          <div className="gx-foot-base">
            <span>
              © {brand.year} {brand.name}. All rights reserved.
            </span>
            <a href="#main">Back to top ↑</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

function isActive(href: string, pathname?: string) {
  if (!pathname || href.includes("#")) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

function NavLinks({ pathname }: { pathname?: string }) {
  return NAV.map((item) => {
    if ("children" in item) return <NavDropdown key={item.label} label={item.label} links={item.children} pathname={pathname} />;
    const active = isActive(item.href, pathname);
    return (
      <Link key={item.href} href={item.href} className={`et-public-link${active ? " is-active" : ""}`} aria-current={active ? "page" : undefined}>
        {item.label}
      </Link>
    );
  });
}

// Opens on hover and keyboard focus (CSS), and on click for touch screens. Escape or leaving it closes it.
function NavDropdown({ label, links, pathname }: { label: string; links: NavLink[]; pathname?: string }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const active = links.some((l) => isActive(l.href, pathname));

  useEffect(() => {
    if (!open) return;
    const onOutside = (e: PointerEvent) => {
      if (!wrap.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onOutside);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onOutside);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div
      ref={wrap}
      className={`gx-drop${open ? " is-open" : ""}`}
      onBlur={(e) => {
        if (!wrap.current?.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        type="button"
        className={`et-public-link gx-drop-btn${active ? " is-active" : ""}`}
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen(!open)}
      >
        {label} <ChevronDown size={14} aria-hidden="true" />
      </button>
      <div className="gx-drop-panel">
        {links.map((l) => {
          const on = isActive(l.href, pathname);
          return (
            <Link
              key={l.href}
              href={l.href}
              className={[on && "is-active", l.rule && "has-rule", l.note && "has-note"].filter(Boolean).join(" ") || undefined}
              aria-current={on ? "page" : undefined}
              onClick={() => setOpen(false)}
            >
              {l.note ? (
                <span>
                  <b>{l.label}</b>
                  <small>{l.note}</small>
                </span>
              ) : (
                l.label
              )}
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function ActiveNavLinks() {
  return <NavLinks pathname={usePathname()} />;
}

// On the scorecard the red button points on to the free session; everywhere else it starts the scorecard.
function HeaderCta({ pathname }: { pathname?: string }) {
  const cta = pathname === "/scorecard" ? { href: "/breakthrough", label: "Apply for a free session" } : { href: "/scorecard", label: "Free scorecard" };
  return (
    <Link href={cta.href} className="gx-btn gx-btn-navy gx-book gx-workshop">
      {cta.label}
    </Link>
  );
}

function ActiveHeaderCta() {
  return <HeaderCta pathname={usePathname()} />;
}
