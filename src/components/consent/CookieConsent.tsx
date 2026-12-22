"use client";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { CONSENT_EVENT, OPEN_SETTINGS_EVENT, readConsent, saveConsent, type Consent } from "@/lib/consent";
import "./consent.css";

const subscribe = (cb: () => void) => {
  window.addEventListener(CONSENT_EVENT, cb);
  return () => window.removeEventListener(CONSENT_EVENT, cb);
};
const snapshot = () => document.cookie.match(/(?:^|; )gx_consent=([^;]*)/)?.[1] ?? "";

// The visitor's current choice, or null before they have made one. Re-renders when the choice changes.
export function useConsent(): Consent | null | undefined {
  const raw = useSyncExternalStore(subscribe, snapshot, () => undefined as unknown as string);
  if (raw === undefined) return undefined; // server render: not known yet
  return raw ? readConsent() : null;
}

// Site-wide cookie banner (first visit) and the Cookie settings dialog (footer link, any time).
export function CookieConsent() {
  const consent = useConsent();
  const [open, setOpen] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [advertising, setAdvertising] = useState(false);
  const dialog = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const show = () => {
      const c = readConsent();
      setAnalytics(c?.analytics ?? false);
      setAdvertising(c?.advertising ?? false);
      setOpen(true);
    };
    window.addEventListener(OPEN_SETTINGS_EVENT, show);
    return () => window.removeEventListener(OPEN_SETTINGS_EVENT, show);
  }, []);

  useEffect(() => {
    if (!open) return;
    dialog.current?.querySelector<HTMLElement>("input, button")?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const choose = (a: boolean, m: boolean) => {
    saveConsent(a, m);
    setOpen(false);
  };

  if (consent === undefined) return null;

  return (
    <>
      {consent === null && !open && (
        <section className="gc-banner" role="region" aria-label="Cookie choices">
          <p>
            <b>Your privacy matters.</b> We use essential cookies to run this website. With your permission, we also use optional cookies to understand visits and measure our advertising. You can
            change your choices at any time. <Link href="/cookies">Cookie Policy</Link>
          </p>
          <div className="gc-actions">
            <button type="button" className="gc-btn is-primary" onClick={() => choose(true, true)}>
              Accept all
            </button>
            <button type="button" className="gc-btn" onClick={() => choose(false, false)}>
              Reject optional
            </button>
            <button
              type="button"
              className="gc-btn is-link"
              onClick={() => {
                setAnalytics(false);
                setAdvertising(false);
                setOpen(true);
              }}
            >
              Manage preferences
            </button>
          </div>
        </section>
      )}

      {open && (
        <div className="gc-overlay" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
          <div className="gc-dialog" role="dialog" aria-modal="true" aria-labelledby="gc-title" ref={dialog}>
            <h2 id="gc-title">Cookie settings</h2>
            <p className="gc-intro">
              Choose which optional cookies we may use. Essential cookies are always on because the site needs them. See the <Link href="/cookies">Cookie Policy</Link> for each cookie and how long
              it lasts.
            </p>
            <div className="gc-row">
              <div>
                <b>Essential</b>
                <span>Keep you signed in, remember your cart and settings, credit a referral and remember this choice.</span>
              </div>
              <span className="gc-always">Always on</span>
            </div>
            <label className="gc-row">
              <div>
                <b>Analytics</b>
                <span>Count visits, pages and article views on this site, and remember the campaign link that brought you.</span>
              </div>
              <input type="checkbox" role="switch" checked={analytics} onChange={(e) => setAnalytics(e.target.checked)} />
            </label>
            <label className="gc-row">
              <div>
                <b>Advertising</b>
                <span>Let the Meta Pixel measure whether our Facebook and Instagram adverts lead to sign-ups or purchases.</span>
              </div>
              <input type="checkbox" role="switch" checked={advertising} onChange={(e) => setAdvertising(e.target.checked)} />
            </label>
            <div className="gc-actions">
              <button type="button" className="gc-btn is-primary" onClick={() => choose(analytics, advertising)}>
                Save my choices
              </button>
              <button type="button" className="gc-btn" onClick={() => choose(false, false)}>
                Reject optional
              </button>
              <button type="button" className="gc-btn" onClick={() => choose(true, true)}>
                Accept all
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

// "Cookie settings" link for footers: reopens the dialog.
export function CookieSettingsLink({ className }: { className?: string }) {
  return (
    <button type="button" className={`gc-settings-link${className ? ` ${className}` : ""}`} onClick={() => window.dispatchEvent(new Event(OPEN_SETTINGS_EVENT))}>
      Cookie settings
    </button>
  );
}
