import type { Viewport } from "next";
import { AuthFrame } from "./AuthFrame";
import { getAcademy } from "@/lib/academy/content";
import "./auth.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const { videos } = await getAcademy();
  return <AuthFrame welcomeVideo={videos.welcome}>{children}</AuthFrame>;
}
