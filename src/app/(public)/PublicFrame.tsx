"use client";
import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import { CartButton } from "@/components/market/CartButton";
import { useBrand } from "@/components/brand/BrandProvider";
import "./author.css";

// Public pages: George's author site. The design is fixed to its cream, navy and gold palette (author.css), so the
// public side has no light/dark switch. Home-page sections are linked with /#anchors so they work from any page.
type NavLink = { href: string; label: string };
type NavItem = NavLink | { label: string; children: NavLink[] };

const BOOKING: NavLink[] = [
  { href: "/#consulting", label: "Consulting" },
  { href: "/#speaking", label: "Speaking" },
  { href: "/books", label: "Books" },
];

const NAV: NavItem[] = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/courses", label: "Courses" },
  { href: "/blog", label: "Insights" },
  { label: "Booking", children: BOOKING },
];

const EXPLORE: NavLink[] = [
  { href: "/about", label: "About George" },
  { href: "/courses", label: "Courses" },
  { href: "/blog", label: "Insights" },
  { href: "/#consulting", label: "Business & HR consulting" },
  { href: "/#speaking", label: "Speaking & workshops" },
  { href: "/books", label: "Bookshop" },
];

export const CONTACT_EMAIL = "info@georgeogunbande.com";
export const LINKEDIN = "https://ca.linkedin.com/in/george-ogunbande-ahrp-66b03525";

export function AuthorMark({ light = false }: { light?: boolean }) {
  const brand = useBrand();
  return (
    <span className={`gx-mark${light ? " is-light" : ""}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={brand.logoUrl || "/author/logo.png"} alt="" />
      <span>
        <b>{brand.name.toUpperCase()}</b>
        <small>Author · Speaker · Strategist</small>
      </span>
    </span>
  );
}

export function PublicFrame({ children, footerLinks }: { children: React.ReactNode; footerLinks?: React.ReactNode }) {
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
            <Link href="/contact" className="gx-btn gx-btn-navy gx-book">
              Book a session
            </Link>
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
              <span className="et-public-menu-label">Menu</span>
              {NAV.map((item) =>
                "children" in item ? (
                  <div key={item.label} className="gx-menu-group">
                    <span className="et-public-menu-label">{item.label}</span>
                    {item.children.map((l) => (
                      <Link key={l.href} href={l.href} onClick={() => setOpen(false)}>
                        {l.label} <ArrowRight size={15} aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                ) : (
                  <Link key={item.href} href={item.href} onClick={() => setOpen(false)}>
                    {item.label} <ArrowRight size={15} aria-hidden="true" />
                  </Link>
                ),
              )}
              <span className="et-public-menu-label">Account</span>
              {[{ href: "/contact", label: "Book a session" }, { href: "/login", label: "Log in" }].map((l) => (
                <Link key={l.href} href={l.href} onClick={() => setOpen(false)}>
                  {l.label} <ArrowRight size={15} aria-hidden="true" />
                </Link>
              ))}
            </nav>
          )}
        </div>
      </header>
      <main className="et-public-main" id="main">
        {children}
      </main>
      <footer className="gx-foot">
        <div className="gx-foot-cols">
          <div className="gx-foot-brand">
            <AuthorMark light />
            <p>
              Better thinking. Stronger businesses.
              <br />
              Ideas put into practice.
            </p>
          </div>
          <nav aria-label="Explore">
            <b>Explore</b>
            {EXPLORE.map((l) => (
              <Link key={l.href} href={l.href}>
                {l.label}
              </Link>
            ))}
          </nav>
          <nav aria-label="Connect">
            <b>Let&apos;s connect</b>
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
            <a href={LINKEDIN} target="_blank" rel="noopener noreferrer">
              Follow on LinkedIn
            </a>
            <span>Edmonton, Alberta · Canada</span>
            {footerLinks}
          </nav>
        </div>
        <div className="gx-foot-base">
          <span>
            © {brand.year} {brand.name}. All rights reserved.
          </span>
          <span className="gx-foot-legal">
            <Link href="/privacy">Privacy</Link>
            <Link href="/terms">Terms</Link>
            <Link href="/refund-policy">Refunds</Link>
            <a href="#main">Back to top ↑</a>
          </span>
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
            <Link key={l.href} href={l.href} className={on ? "is-active" : undefined} aria-current={on ? "page" : undefined} onClick={() => setOpen(false)}>
              {l.label}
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
