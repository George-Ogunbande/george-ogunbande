import { AuthFrame } from "@/app/(auth)/AuthFrame";
import "@/app/(auth)/auth.css";

export default function AdminAuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <AuthFrame title="Manage your site from one place." body="Orders, courses, bookings, content and readers. Staff access only." badge="Admin access only">
      {children}
    </AuthFrame>
  );
}
