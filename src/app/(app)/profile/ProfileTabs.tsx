"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { UserRound } from "lucide-react";

const TABS = [
  { href: "/profile", label: "Overview" },
  { href: "/profile/courses", label: "Courses" },
  { href: "/profile/certificates", label: "Certificates" },
  { href: "/profile/activity", label: "Activity" },
  { href: "/profile/badges", label: "Badges" },
  { href: "/profile/notes", label: "Notes" },
];

export function ProfileTabs({ badges = true }: { badges?: boolean }) {
  const pathname = usePathname();
  const tabs = badges ? TABS : TABS.filter((t) => t.href !== "/profile/badges");
  const current = tabs.find((t) => t.href === pathname) ?? tabs[0];
  return (
    <>
      <div>
        <p className="et-set-crumb">
          <UserRound size={12} />
          Profile <span>/</span> {current.label}
        </p>
        <h1>Profile</h1>
      </div>
      <nav className="et-seg" aria-label="Profile sections">
        {tabs.map(({ href, label }) => (
          <Link key={href} href={href} className={pathname === href ? "is-on" : ""} aria-current={pathname === href ? "page" : undefined}>
            {label}
          </Link>
        ))}
      </nav>
    </>
  );
}
