import Link from "next/link";

// The navy "Want it done for you?" band that ends the academy pages and leads to the workshop.
export function WorkshopBand() {
  return (
    <section className="ga-sec is-navy">
      <div className="ga-band">
        <div>
          <p className="ga-eyebrow">Want it done for you?</p>
          <h2>Join the free 2-hour Client Engine workshop</h2>
          <p>Build your client system live with George. Then decide if you want the Install.</p>
        </div>
        <Link href="/client-engine" className="ga-btn">
          Save my seat
        </Link>
      </div>
    </section>
  );
}

// The academy's own slim footer (handoff pages 1 to 3). The site's large footer is hidden on these pages.
export function AcademyFooter() {
  return (
    <footer className="ga-foot">
      <b>GEORGE OGUNBANDE</b>
      <span>Autopilot Academy · Free courses for owner-run businesses · 14-day refund on Pro</span>
      <a href="mailto:info@georgeogunbande.com">info@georgeogunbande.com</a>
    </footer>
  );
}
