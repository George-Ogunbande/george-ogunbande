import Link from "next/link";
import { PageHead } from "@/components/dash/ui";
import { requireAdmin } from "@/lib/admin";
import { purgeExpiredUsers } from "./actions";
import { UsersTable } from "./UsersTable";
import { SEGMENT_TABS } from "./tabs";

export const metadata = { title: "Customers" };

// bookings is newer than the generated types, so it is read through a small untyped view.
type BookingEmails = { from: (t: string) => { select: (c: string) => { limit: (n: number) => PromiseLike<{ data: { email: string }[] | null }> } } };

// Up to this many accounts load at once, so search and role tabs filter in the browser as you type. Past it, the
// list switches to searching on the server.
const LOAD_ALL = 5000;
const PAGE = 25;

type PaidRow = { user_id: string | null; order_id: string | null; amount_minor: number; book_id: string | null; course_id: string | null; quantity: number | null; paid_at: string | null };

// Every paid payment, read a thousand at a time so there is no ceiling on how many a shop can have.
async function loadPaid(db: Awaited<ReturnType<typeof requireAdmin>>["db"]) {
  const out: PaidRow[] = [];
  for (let from = 0; from < 500_000; from += 1000) {
    const { data } = await db
      .from("payments")
      .select("user_id, order_id, amount_minor, book_id, course_id, quantity, paid_at")
      .eq("status", "success")
      .order("id")
      .range(from, from + 999);
    if (!data?.length) break;
    out.push(...(data as PaidRow[]));
    if (data.length < 1000) break;
  }
  return { data: out };
}

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ q?: string; segment?: string; page?: string; deleted?: string }> }) {
  const { db, admin } = await requireAdmin("users");
  const sp = await searchParams;
  const q = sp.q?.trim() ?? "";
  const segment = SEGMENT_TABS.find((t) => t.value === sp.segment)?.value;
  const page = Math.max(1, Number(sp.page) || 1);
  const deleted = sp.deleted === "1";

  await purgeExpiredUsers(db);
  const { data: all } = await db.rpc("admin_list_users", { p_deleted: deleted, p_limit: LOAD_ALL, p_offset: 0 });
  const everyone = all ?? [];

  // What each person has bought: one pass over paid payments (and the consulting requests by email), added up here.
  const [{ data: paid }, { data: asked }] = await Promise.all([
    loadPaid(db),
    (db as unknown as BookingEmails).from("bookings").select("email").limit(20000),
  ]);
  type Spend = { spent: number; orders: Set<string>; books: number; courses: number; last: string | null };
  const spend = new Map<string, Spend>();
  for (const p of paid ?? []) {
    if (!p.user_id) continue;
    const s = spend.get(p.user_id) ?? { spent: 0, orders: new Set<string>(), books: 0, courses: 0, last: null };
    s.spent += p.amount_minor;
    if (p.order_id) s.orders.add(p.order_id);
    if (p.book_id) s.books += p.quantity ?? 1;
    if (p.course_id) s.courses += 1;
    if (p.paid_at && (!s.last || p.paid_at > s.last)) s.last = p.paid_at;
    spend.set(p.user_id, s);
  }
  const calls = new Map<string, number>();
  for (const b of asked ?? []) calls.set(b.email.toLowerCase(), (calls.get(b.email.toLowerCase()) ?? 0) + 1);
  const total = Number(everyone[0]?.total_count ?? 0);
  const local = total <= LOAD_ALL;

  // Too many to hold in the browser: search, filter and page on the server instead.
  const rows = local
    ? everyone
    : ((
        await db.rpc("admin_list_users", {
          p_search: q || undefined,
          p_deleted: deleted,
          p_limit: PAGE,
          p_offset: (page - 1) * PAGE,
        })
      ).data ?? []);

  return (
    <div className="et-page">
      <PageHead title={deleted ? "Deleted customers" : "Customers"} sub={deleted ? "Restorable for 30 days, then erased automatically." : `${total} ${total === 1 ? "account" : "accounts"}`}>
        <div className="et-inline">
          <Link href={deleted ? "/admin/users" : "/admin/users?deleted=1"} className="et-btn et-btn-ghost">
            {deleted ? "Active customers" : "Deleted customers"}
          </Link>
        </div>
      </PageHead>
      <UsersTable
        key={local ? "local" : `${q}|${page}`}
        rows={rows
          .map((u) => {
            const s = spend.get(u.id);
            return {
          id: u.id,
          email: u.email,
          name: u.full_name ?? "",
          avatar: u.avatar_url,
          roles: u.roles,
          status: u.status,
          spent: s?.spent ?? 0,
          orders: s?.orders.size ?? 0,
          books: s?.books ?? 0,
          courses: s?.courses ?? 0,
          calls: calls.get(u.email.toLowerCase()) ?? 0,
          lastPurchase: s?.last ?? null,
          joined: u.created_at,
          lastSignIn: u.last_sign_in_at,
          confirmed: u.email_confirmed,
            };
          })
          .sort((a, b) => b.spent - a.spent || (a.joined < b.joined ? 1 : -1))}
        local={local}
        serverTotal={local ? 0 : Number(rows[0]?.total_count ?? 0)}
        initial={{ q, segment, page }}
        deleted={deleted}
        adminId={admin.id}
      />
    </div>
  );
}
