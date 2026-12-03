import Link from "next/link";
import {
  BookOpen,
  BookText,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  ExternalLink,
  MessagesSquare,
  PenLine,
  Plus,
  Truck,
  UserCheck,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { redirect } from "next/navigation";
import { StatStrip } from "@/components/dash/ui";
import { BarChart } from "@/components/dash/BarChart";
import { requireAdmin } from "@/lib/admin";
import { featuresFor } from "@/lib/data/features";
import { dayLabel, getActivityFeed } from "@/lib/data/admin";
import { compactMoney, formatDate } from "@/lib/format";
import { ROLE_LABELS, primaryRole } from "@/lib/roles";
import { ActivityFeed } from "./ActivityFeed";
import { Avatar } from "@/components/dash/Avatar";

export const metadata = { title: "Dashboard" };

const DAY = 86_400_000;

// The bookings table is newer than the generated types, so it is read through a small untyped view.
type Untyped = { from: (t: string) => { select: (c: string, o: { count: "exact"; head: true }) => { eq: (c: string, v: string) => PromiseLike<{ count: number | null }> } } };

export default async function AdminHome({ searchParams }: { searchParams: Promise<{ denied?: string }> }) {
  const { admin, db } = await requireAdmin();
  const { denied } = await searchParams;
  // Editors and accounts staff start in their own area.
  if (!admin.isSuper) redirect(admin.roles.includes("accountant") ? "/admin/financials" : "/admin/blog");
  const count = { count: "exact", head: true } as const;
  const flags = await featuresFor(admin.roles);
  const chatsOn = flags.support_chats;

  const now = new Date();
  const weekAgo = new Date(now.getTime() - 7 * DAY).toISOString();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  const [users, newUsers, published, drafts, openChats, reviews, scheduled, revenue, daily, recent, feed, books, bookDrafts, bookSales, toSend, newBookings, confirmedBookings, stuckOrders] =
    await Promise.all([
      db.from("profiles").select("id", count),
      db.from("profiles").select("id", count).gte("created_at", weekAgo),
      db.from("courses").select("id", count).eq("status", "published"),
      db.from("courses").select("id", count).eq("status", "draft"),
      db.from("support_threads").select("id", count).neq("status", "closed"),
      db.from("course_reviews").select("id", count).eq("approved", false),
      db.from("announcements").select("id", count).eq("status", "scheduled").gt("scheduled_at", now.toISOString()),
      db.from("payments").select("amount_minor, course_id, book_id").eq("status", "success").gte("paid_at", monthStart),
      db.rpc("admin_daily_activity", { p_days: 14 }),
      db
        .from("profiles")
        .select("id, full_name, avatar_url, created_at, roles:user_roles!user_roles_user_id_fkey(role)")
        .is("deleted_at", null)
        .order("created_at", { ascending: false })
        .limit(5),
      getActivityFeed(db, 8),
      db.from("books").select("id", count).eq("status", "published"),
      db.from("books").select("id", count).eq("status", "draft"),
      db.from("payments").select("quantity").eq("status", "success").not("book_id", "is", null),
      db.from("orders").select("id", count).eq("status", "success").eq("fulfillment", "unfulfilled"),
      (db as unknown as Untyped).from("bookings").select("id", count).eq("status", "new"),
      (db as unknown as Untyped).from("bookings").select("id", count).eq("status", "confirmed"),
      db.from("orders").select("id", count).eq("status", "success").like("note", "Paid, but%"),
    ]);

  const n = (r: { count: number | null }) => r.count ?? 0;
  const paid = revenue.data ?? [];
  const monthRevenue = paid.reduce((sum, p) => sum + p.amount_minor, 0);
  const bookRevenue = paid.filter((p) => p.book_id).reduce((sum, p) => sum + p.amount_minor, 0);
  const courseRevenue = paid.filter((p) => p.course_id).reduce((sum, p) => sum + p.amount_minor, 0);
  const booksSold = (bookSales.data ?? []).reduce((sum, p) => sum + p.quantity, 0);
  const signups = (daily.data ?? []).map((d) => ({ label: dayLabel(d.day), value: d.signups }));
  const signupTotal = signups.reduce((sum, d) => sum + d.value, 0);
  const first = (admin.name || "there").split(" ")[0];
  const today = now.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "Africa/Lagos" });

  const attention: { icon: LucideIcon; label: string; count: number; href: string }[] = [
    { icon: Wallet, label: "Paid orders that need finishing", count: n(stuckOrders), href: "/admin/financials" },
    { icon: CalendarCheck, label: "New consulting requests", count: n(newBookings), href: "/admin/bookings" },
    { icon: Truck, label: "Printed orders to send", count: n(toSend), href: "/admin/books/orders" },
    { icon: UserCheck, label: "Course reviews to approve", count: n(reviews), href: "/admin/courses/reviews" },
    ...(chatsOn ? [{ icon: MessagesSquare, label: "Open support chats", count: n(openChats), href: "/admin/chats" }] : []),
    { icon: PenLine, label: "Draft courses", count: n(drafts), href: "/admin/courses?status=draft" },
    ...(flags.announcements ? [{ icon: CalendarClock, label: "Scheduled announcements", count: n(scheduled), href: "/admin/announcements" }] : []),
  ];
  const pending = attention.filter((a) => a.count > 0);

  return (
    <div className="et-page">
      <div className="et-admin-head">
        <div>
          <p className="et-admin-date">{today}</p>
          <h1>Hello, {first}</h1>
          <p className="et-muted">Here&apos;s everything happening right now.</p>
        </div>
        <div className="et-inline">
          <Link href="/" target="_blank" className="et-btn et-btn-ghost">
            <ExternalLink size={15} /> View site
          </Link>
          <Link href="/admin/bookings" className="et-btn et-btn-ghost">
            <CalendarCheck size={15} /> Bookings
          </Link>
          <Link href="/admin/courses/new" className="et-btn et-btn-ghost">
            <Plus size={15} /> New course
          </Link>
          <Link href="/admin/books/new" className="et-btn et-btn-primary">
            <Plus size={15} /> New book
          </Link>
        </div>
      </div>

      {denied && <p className="et-flash et-flash-err">That area is for super admins only.</p>}

      <StatStrip
        items={[
          { label: "Revenue this month", value: compactMoney(monthRevenue), icon: Wallet, href: "/admin/financials", hint: "All successful payments" },
          { label: "Book sales", value: compactMoney(bookRevenue), icon: BookText, href: "/admin/books/orders", hint: `${booksSold} sold in total` },
          { label: "Course sales", value: compactMoney(courseRevenue), icon: BookOpen, href: "/admin/courses", hint: `${n(published)} live` },
          { label: "Consulting requests", value: n(newBookings), icon: CalendarCheck, href: "/admin/bookings", hint: `${n(confirmedBookings)} confirmed` },
        ]}
      />
      <StatStrip
        items={[
          { label: "Customers", value: n(users), icon: Users, href: "/admin/users", hint: n(newUsers) ? `+${n(newUsers)} this week` : "No new customers this week" },
          { label: "Books on sale", value: n(books), icon: BookText, href: "/admin/books", hint: `${n(bookDrafts)} in draft` },
          { label: "Live courses", value: n(published), icon: BookOpen, href: "/admin/courses?status=published", hint: `${n(drafts)} in draft` },
          chatsOn
            ? { label: "Open chats", value: n(openChats), icon: MessagesSquare, href: "/admin/chats", hint: n(openChats) ? "Customers waiting" : "Inbox clear" }
            : { label: "Printed orders to send", value: n(toSend), icon: Truck, href: "/admin/books/orders", hint: n(toSend) ? "Waiting to ship" : "Nothing to send" },
        ]}
      />

      <div className="et-grid-main is-stretch">
        <section className="et-card">
          <div className="et-card-head">
            <h2>New customers</h2>
            <span className="et-muted" style={{ fontSize: 12.5 }}>
              <b style={{ color: "var(--a-fg)" }}>{signupTotal}</b> in the last 14 days ·{" "}
              <Link href="/admin/tracking" style={{ color: "var(--accent)", fontWeight: 600 }}>
                Tracking
              </Link>
            </span>
          </div>
          <BarChart data={signups} integer height={200} />
        </section>

        <div style={{ display: "flex", flexDirection: "column", gap: 16, minWidth: 0 }}>
          <section className="et-card">
            <div className="et-card-head">
              <h2>Needs attention</h2>
            </div>
            {pending.length ? (
              <ul className="et-attn">
                {pending.map(({ icon: Icon, label, count: c, href }) => (
                  <li key={label}>
                    <Link href={href}>
                      <span className="et-set-icon">
                        <Icon size={16} />
                      </span>
                      <span>{label}</span>
                      <b>{c}</b>
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="et-attn-clear">
                <CheckCircle2 size={16} /> You&apos;re all caught up.
              </p>
            )}
          </section>

          <section className="et-card">
            <div className="et-card-head">
              <h2>Newest customers</h2>
              <Link href="/admin/users">All customers</Link>
            </div>
            <ul className="et-people">
              {(recent.data ?? []).map((u) => {
                const name = u.full_name || "Unnamed";
                return (
                  <li key={u.id}>
                    <Link href={`/admin/users/${u.id}`}>
                                            <Avatar src={u.avatar_url} initial={name.charAt(0).toUpperCase()} seed={name} className="et-avatar" />
                      <span className="et-people-main">
                        <b>{name}</b>
                        <small>{formatDate(u.created_at)}</small>
                      </span>
                      <span className="et-tag">{ROLE_LABELS[primaryRole(u.roles.map((r) => r.role))]}</span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>
      </div>

      <section className="et-card">
        <div className="et-card-head">
          <h2>Recent activity</h2>
          <Link href="/admin/tracking">See all</Link>
        </div>
        <ActivityFeed items={feed} />
      </section>
    </div>
  );
}
