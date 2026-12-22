"use client";
import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Script from "next/script";
import { captureUtm } from "@/lib/academy/track";
import { useConsent } from "@/components/consent/CookieConsent";

const PIXEL = process.env.NEXT_PUBLIC_META_PIXEL_ID;

// Site-wide: remembers first-touch UTM tags (only with analytics consent) and, when NEXT_PUBLIC_META_PIXEL_ID is set
// and the visitor allows advertising cookies, loads the Meta Pixel and sends a PageView on every client-side
// navigation. Lead and Purchase events are sent by the pages that earn them.
export function SiteTracking() {
  const path = usePathname();
  const first = useRef(true);
  const consent = useConsent();
  const ads = consent?.advertising === true;
  useEffect(() => {
    if (consent?.analytics) captureUtm();
  }, [consent?.analytics]);
  useEffect(() => {
    // The first PageView is sent by the init script below; this covers later navigations.
    if (first.current) {
      first.current = false;
      return;
    }
    const fbq = (window as unknown as { fbq?: (c: string, e: string) => void }).fbq;
    if (PIXEL && fbq && ads) fbq("track", "PageView");
  }, [path, ads]);
  if (!ads || !PIXEL || !/^\d{6,20}$/.test(PIXEL)) return null;
  return (
    <Script id="meta-pixel" strategy="afterInteractive">
      {`!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${PIXEL}');fbq('track','PageView');`}
    </Script>
  );
}
