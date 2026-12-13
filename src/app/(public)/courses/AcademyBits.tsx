import Link from "next/link";
import { pageContent } from "@/lib/site-content/server";

// The navy "Want it done for you?" band that ends the academy pages and leads to the workshop.
export async function WorkshopBand() {
  const c = await pageContent("courses");
  return (
    <section className="ga-sec is-navy">
      <div className="ga-band">
        <div>
          <p className="ga-eyebrow">{c.t("bandEyebrow")}</p>
          <h2>{c.t("bandTitle")}</h2>
          <p>{c.t("bandText")}</p>
        </div>
        <Link href="/client-engine/workshop" className="ga-btn">
          {c.t("bandButton")}
        </Link>
      </div>
    </section>
  );
}

// The academy's own slim footer (handoff pages 1 to 3). The site's large footer is hidden on these pages.
export async function AcademyFooter() {
  const c = await pageContent("courses");
  return (
    <footer className="ga-foot">
      <b>GEORGE OGUNBANDE</b>
      <span>{c.t("footerLine")}</span>
      <a href="mailto:info@georgeogunbande.com">info@georgeogunbande.com</a>
    </footer>
  );
}
