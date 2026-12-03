import Link from "next/link";
import { PageHead } from "@/components/dash/ui";
import { requireAdmin } from "@/lib/admin";
import type { AppRole } from "@/lib/roles";
import { purgeExpiredUsers } from "./actions";
import { UsersTable, type UserRow } from "./UsersTable";
import { SEGMENT_TABS } from "./tabs";

export const metadata = { title: "Customers" };

const PAGE = 25;

// A cursor is the last row of the page before: "<spent in kobo>.<user id>". Anything else starts from the top.
const CURSOR = /^(\d{1,18})\.([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/i;

// The list function is newer than the generated types (migration 0006), so it is called through a small untyped view.
type CustomerRow = {
  id: string;
  email: string;
  full_name: string | null;
  avatar_url: string | null;
  roles: AppRole[];
  status: string;
  created_at: string;
  last_sign_in_at: string | null;
  email_confirmed: boolean;
  spent_minor: number | string;
  orders: number;
  books: number;
  courses: number;
  calls: number;
  last_purchase: string | null;
  total_count: number | string;
};
type CustomersRpc = {
  rpc: (fn: "admin_list_customers", args: Record<string, unknown>) => PromiseLike<{ data: CustomerRow[] | null; error: { message: string } | null }>;
};

export default async function UsersPage({ searchParams }: { searchParams: Promise<{ q?: string; segment?: string; after?: string; deleted?: string }> }) {
  const { db, admin } = await requireAdmin("users");
  const sp = await searchParams;
  const q = (sp.q ?? "").trim().slice(0, 100);
  const segment = SEGMENT_TABS.find((t) => t.value === sp.segment)?.value;
  const deleted = sp.deleted === "1";
  const cursor = CURSOR.exec(sp.after ?? "");

  await purgeExpiredUsers(db);
  const { data, error } = await (db as unknown as CustomersRpc).rpc("admin_list_customers", {
    p_search: q || null,
    p_segment: segment ?? null,
    p_deleted: deleted,
    p_limit: PAGE + 1,
    p_after_spent: cursor ? cursor[1] : null,
    p_after_id: cursor ? cursor[2] : null,
  });

  let rows: UserRow[];
  let total: number;
  let next: string | null = null;
  // Until migration 0006 is run, fall back to the plain account list (no purchase totals, no segments).
  const fallback = !!error;
  if (!fallback) {
    const got = data ?? [];
    const page = got.slice(0, PAGE);
    total = Number(got[0]?.total_count ?? 0);
    const last = page[page.length - 1];
    next = got.length > PAGE && last ? `${Number(last.spent_minor)}.${last.id}` : null;
    rows = page.map((u) => ({
      id: u.id,
      email: u.email,
      name: u.full_name ?? "",
      avatar: u.avatar_url,
      roles: u.roles,
      status: u.status,
      spent: Number(u.spent_minor),
      orders: u.orders,
      books: u.books,
      courses: u.courses,
      calls: u.calls,
      lastPurchase: u.last_purchase,
      joined: u.created_at,
      lastSignIn: u.last_sign_in_at,
      confirmed: u.email_confirmed,
    }));
  } else {
    const { data: plain } = await db.rpc("admin_list_users", { p_search: q || undefined, p_deleted: deleted, p_limit: PAGE, p_offset: 0 });
    total = Number(plain?.[0]?.total_count ?? 0);
    rows = (plain ?? []).map((u) => ({
      id: u.id,
      email: u.email,
      name: u.full_name ?? "",
      avatar: u.avatar_url,
      roles: u.roles,
      status: u.status,
      spent: 0,
      orders: 0,
      books: 0,
      courses: 0,
      calls: 0,
      lastPurchase: null,
      joined: u.created_at,
      lastSignIn: u.last_sign_in_at,
      confirmed: u.email_confirmed,
    }));
  }

  return (
    <div className="et-page">
      <PageHead title={deleted ? "Deleted customers" : "Customers"} sub={deleted ? "Restorable for 30 days, then erased automatically." : `${total} ${total === 1 ? "account" : "accounts"}`}>
        <div className="et-inline">
          <Link href={deleted ? "/admin/users" : "/admin/users?deleted=1"} className="et-btn et-btn-ghost">
            {deleted ? "Active customers" : "Deleted customers"}
          </Link>
        </div>
      </PageHead>
      {fallback && <p className="et-flash et-flash-err">Purchase totals and tabs need database migration 0006. Until it is run, this is the plain account list.</p>}
      <UsersTable key={`${q}|${segment}|${sp.after ?? ""}|${deleted}`} rows={rows} total={total} next={next} first={!!cursor} initial={{ q, segment }} deleted={deleted} adminId={admin.id} tabs={!fallback} />
    </div>
  );
}
