import { ImageResponse } from "next/og";
import { siteHost } from "@/lib/email/site";

export const alt = "The Client Engine: a free 2-hour live workshop for owner-run small businesses";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Share card for the workshop page, used by Meta ads previews and shared links.
export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#0f2a22", color: "#ffffff", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", padding: "10px 20px", background: "#d9901a", color: "#0f2a22", fontSize: 24, fontWeight: 700 }}>FREE 2-HOUR LIVE WORKSHOP</div>
          <div style={{ display: "flex", fontSize: 24, color: "#a8c2b6" }}>{siteHost()}/client-engine/workshop</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "flex", fontSize: 84, fontWeight: 800, lineHeight: 1.02, letterSpacing: -3 }}>Costs are up.</div>
          <div style={{ display: "flex", fontSize: 84, fontWeight: 800, lineHeight: 1.02, letterSpacing: -3, color: "#d9901a" }}>Your customers should be too.</div>
          <div style={{ display: "flex", fontSize: 30, color: "#cfe0d8", marginTop: 12 }}>Answer every lead, follow up every quote and bring past customers back.</div>
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#ffffff" }}>The Client Engine with George Ogunbande</div>
      </div>
    ),
    size,
  );
}
