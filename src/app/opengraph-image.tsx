import { ImageResponse } from "next/og";
import { getBrand } from "@/lib/brand";
import { siteHost } from "@/lib/email/site";

export const alt = "George Ogunbande: author, speaker and systems builder for owner-run businesses";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// The default share card (WhatsApp, X, LinkedIn, Facebook previews) for pages without their own image, in the
// author site's navy, cream and gold.
export default async function Image() {
  const brand = await getBrand();
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#142329", color: "#ffffff", fontFamily: "serif" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", fontSize: 34, letterSpacing: 4, color: "#DFB66C" }}>{brand.name.toUpperCase()}</div>
          <div style={{ display: "flex", fontSize: 24, color: "#9fb0b5", fontFamily: "sans-serif" }}>{siteHost()}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ display: "flex", fontSize: 80, lineHeight: 1.05, letterSpacing: -2 }}>Get more customers.</div>
          <div style={{ display: "flex", fontSize: 80, lineHeight: 1.05, letterSpacing: -2, color: "#DFB66C" }}>Keep them coming back.</div>
          <div style={{ display: "flex", fontSize: 30, color: "#c9d3d6", marginTop: 10, fontFamily: "sans-serif" }}>Books, free courses and a live workshop for owner-run businesses.</div>
        </div>
        <div style={{ display: "flex", gap: 14, fontFamily: "sans-serif" }}>
          {["Author", "Speaker", "Systems Builder"].map((t) => (
            <div key={t} style={{ display: "flex", padding: "12px 22px", borderRadius: 2, background: "#C13908", color: "#ffffff", fontSize: 24, fontWeight: 600 }}>
              {t}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}
