import type { Metadata } from "next";
import { Bricolage_Grotesque, Familjen_Grotesk, JetBrains_Mono } from "next/font/google";
import "./client-engine.css";

// The funnel has its own look (green and amber), apart from the site theme, so it loads its own fonts.
const display = Bricolage_Grotesque({ variable: "--ce-display", subsets: ["latin"], weight: ["500", "700", "800"], preload: false });
const body = Familjen_Grotesk({ variable: "--ce-body", subsets: ["latin"], weight: ["400", "500", "600", "700"], preload: false });
const mono = JetBrains_Mono({ variable: "--ce-mono", subsets: ["latin"], weight: ["400", "600"], preload: false });

export const metadata: Metadata = {
  openGraph: { type: "website" },
};

export default function ClientEngineLayout({ children }: { children: React.ReactNode }) {
  return <div className={`ce ${display.variable} ${body.variable} ${mono.variable}`}>{children}</div>;
}
