import Link from "next/link";
import { after } from "next/server";
import { BookOpen, BookText, CalendarCheck, Download } from "lucide-react";
import { EmptyMini } from "@/components/dash/ui";
import { BookCover } from "@/components/market/BookGrid";
import { AnnouncementBar } from "@/components/dash/AnnouncementBar";
import { getCurrentUser } from "@/lib/auth";
import { getMyCourses } from "@/lib/data/learn";
import { getMyBooks } from "@/lib/data/books";
import { syncBadges } from "@/lib/data/badges";
import { syncCertificates } from "@/lib/data/certificates";
import { sendDueAnnouncements } from "@/lib/email/notify";
import { getPlatformSettings } from "@/lib/platform";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatBytes } from "@/lib/format";

export const metadata = { title: "My library" };

type BookingRow = { id: string; engagement: string; format: string; event_date: string | null; status: string };
type BookingsView = { from: (t: string) => { select: (c: string) => { eq: (c: string, v: string) => { order: (c: string, o: { ascending: boolean }) => { limit: (n: number) => PromiseLike<{ data: BookingRow[] | null }> } } } } };

const STATUS: Record<string, string> = { new: "Received", contacted: "In touch", confirmed: "Confirmed", declined: "Declined", done: "Done" };

// What this customer has bought or booked, in one place: e-books, courses and consulting.
export default async function MyLibrary() {
  const user = await getCurrentUser();
  after(sendDueAnnouncements);
  const [mine, books, platform] = await Promise.all([getMyCourses(), getMyBooks(user.id), getPlatformSettings(), syncBadges(user.id), syncCertificates(user.id)]);
  // The bookings table is newer than the generated types, so it is read through a small untyped view.
  const { data: bookings } = await (createAdminClient() as unknown as BookingsView)
    .from("bookings")
    .select("id, engagement, format, event_date, status")
    .eq("email", user.email.toLowerCase())
    .order("created_at", { ascending: false })
    .limit(5);

  const first = (user.name || "there").split(" ")[0];
  const active = mine.filter((c) => !c.completed);
  const nothing = !mine.length && !books.ebooks.length && !books.orders.length && !bookings?.length;

  return (
    <div className="et-page">
      {platform.announcement && <AnnouncementBar text={platform.announcement.text} link={platform.announcement.link} />}
      <div className="et-admin-head">
        <div>
          <h1>Welcome back, {first}</h1>
          <p className="et-muted">Your books, courses and bookings in one place.</p>
        </div>
        {active[0] && (
          <Link href={`/learn/course/${active[0].id}`} className="et-btn et-btn-primary">
            Continue {active[0].title}
          </Link>
        )}
      </div>

      {nothing && (
        <section className="et-card">
          <EmptyMini icon={BookText} title="Nothing here yet" action={{ href: "/books", label: "Browse books" }}>
            Books and courses you buy, and consulting you book, show up here.
          </EmptyMini>
        </section>
      )}

      {books.ebooks.length > 0 && (
        <section className="et-card">
          <div className="et-card-head">
            <h2>My books</h2>
            <Link href="/learn/books">All books and orders</Link>
          </div>
          <ul className="et-mybooks">
            {books.ebooks.slice(0, 4).map((b) => (
              <li key={b.id}>
                <BookCover url={b.coverUrl} title={b.title} />
                <div>
                  <Link href={`/books/${b.slug}`}>
                    <b>{b.title}</b>
                  </Link>
                  <small>{[b.author, b.fileSize ? formatBytes(b.fileSize) : null].filter(Boolean).join(" · ")}</small>
                </div>
                <a href={`/api/books/${b.id}/download`} className="et-btn et-btn-primary et-btn-sm">
                  <Download size={14} /> Download
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {mine.length > 0 && (
        <section className="et-card">
          <div className="et-card-head">
            <h2>My courses</h2>
            <Link href="/learn/courses">All courses</Link>
          </div>
          <ul className="et-people">
            {mine.slice(0, 5).map((c) => (
              <li key={c.id}>
                <Link href={`/learn/course/${c.id}`}>
                  <span className="et-set-icon">
                    <BookOpen size={16} />
                  </span>
                  <span className="et-people-main">
                    <b>{c.title}</b>
                    <small>{c.completed ? "Completed" : `${c.progress}% done`}</small>
                  </span>
                  <span className="et-tag">{c.completed ? "Review" : c.done ? "Continue" : "Start"}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {bookings && bookings.length > 0 && (
        <section className="et-card">
          <div className="et-card-head">
            <h2>My bookings</h2>
            <Link href="/book">Book a call</Link>
          </div>
          <ul className="et-people">
            {bookings.map((b) => (
              <li key={b.id}>
                <span className="et-set-icon">
                  <CalendarCheck size={16} />
                </span>
                <span className="et-people-main">
                  <b>{b.engagement}</b>
                  <small>{[b.format, b.event_date].filter(Boolean).join(" · ")}</small>
                </span>
                <span className="et-tag">{STATUS[b.status] ?? b.status}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
