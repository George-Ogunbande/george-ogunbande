import { ImageResponse } from "next/og";
import { siteHost } from "@/lib/email/site";

export const OG_SIZE = { width: 1200, height: 630 };

// Share card (1200x630) for the Client Engine funnel pages, in the site's navy, red and cream.
export function ogCard({ kicker, title, accent, line, path }: { kicker: string; title: string; accent: string; line: string; path: string }) {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: 72, background: "#142329", color: "#ffffff", fontFamily: "serif" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontFamily: "sans-serif" }}>
          <div style={{ display: "flex", padding: "10px 20px", background: "#c13908", color: "#ffffff", fontSize: 24, fontWeight: 700, letterSpacing: 2 }}>{kicker}</div>
          <div style={{ display: "flex", fontSize: 24, color: "#b9c2c4" }}>{`${siteHost()}${path}`}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "flex", fontSize: 76, lineHeight: 1.05 }}>{title}</div>
          <div style={{ display: "flex", fontSize: 76, lineHeight: 1.05, color: "#f0e3c4" }}>{accent}</div>
          <div style={{ display: "flex", fontSize: 30, color: "#e8ecec", marginTop: 16, fontFamily: "sans-serif" }}>{line}</div>
        </div>
        <div style={{ display: "flex", fontSize: 26, letterSpacing: 4, fontFamily: "sans-serif", fontWeight: 700 }}>GEORGE OGUNBANDE</div>
      </div>
    ),
    OG_SIZE,
  );
}
