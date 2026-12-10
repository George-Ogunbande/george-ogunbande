import type { Metadata, Viewport } from "next";
import { Welcome } from "./Welcome";
import "./welcome.css";

export const metadata: Metadata = { title: "Welcome", robots: { index: false } };
export const viewport: Viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" };

// Start screen of the installed app (manifest start_url and the iOS app). Signed-in people skip straight to the
// dashboard (see the proxy).
export default function WelcomePage() {
  return <Welcome />;
}
