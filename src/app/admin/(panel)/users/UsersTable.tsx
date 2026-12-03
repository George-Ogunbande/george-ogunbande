"use client";
import { useEffect, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Loader2, Search, X } from "lucide-react";
import { Avatar } from "@/components/dash/Avatar";
import { Status } from "@/components/dash/ui";
import { compactMoney, formatDate } from "@/lib/format";
import { ROLE_LABELS, STAFF_ROLES, type AppRole } from "@/lib/roles";
import { RoleSwitcher } from "./RoleSwitcher";
import { SEGMENT_TABS, type Segment } from "./tabs";

export type UserRow = {
  id: string;
  email: string;
  name: string;
  avatar: string | null;
  roles: AppRole[];
  status: string;
  // What this person has bought. Money is in kobo; "calls" is consulting requests sent with their email.
  spent: number;
  orders: number;
  books: number;
  courses: number;
  calls: number;
  lastPurchase: string | null;
  joined: string;
  lastSignIn: string | null;
  confirmed: boolean;
};

type Props = {
  rows: UserRow[];
  total: number;
  // Cursor for the next page, or null on the last one. `first` is true when this is not the first page.
  next: string | null;
  first: boolean;
  initial: { q: string; segment?: Segment };
  deleted: boolean;
  adminId: string;
  // The segment tabs need the database function from migration 0006.
  tabs: boolean;
};

export function UsersTable({ rows: shown, total, next, first, initial, deleted, adminId, tabs }: Props) {
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const [q, setQ] = useState(initial.q);
  const [pending, start] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const segment = initial.segment;
  const showTeam = segment === "team";

  // Every filter and page lives in the URL, so a view can be shared or reloaded. Changing the search or tab starts
  // again from the first page.
  function go(next: { q?: string; segment?: Segment | null; after?: string | null }) {
    const p = new URLSearchParams(params.toString());
    const set = (k: string, v: string | null | undefined) => (v ? p.set(k, v) : p.delete(k));
    if ("q" in next) set("q", next.q?.trim());
    if ("segment" in next) set("segment", next.segment ?? null);
    set("after", next.after ?? null);
    start(() => router.replace(`${path}${p.size ? `?${p}` : ""}`, { scroll: false }));
  }

  function typing(value: string) {
    setQ(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => go({ q: value }), 300);
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <section className="et-card">
      <div className="et-filters">
        {/* The segments need every account in the browser, so past that size only search is offered. */}
        {tabs && (
          <div className="et-tabs">
            {SEGMENT_TABS.map((t) => (
              <button key={t.label} type="button" className={t.value === segment ? "is-on" : ""} onClick={() => go({ segment: t.value ?? null })}>
                {t.label}
              </button>
            ))}
          </div>
        )}
        <form role="search" className="et-user-search" onSubmit={(e) => e.preventDefault()}>
          {pending ? <Loader2 size={15} className="et-spin" /> : <Search size={15} />}
          <input value={q} onChange={(e) => typing(e.target.value)} className="et-input" placeholder="Search name or email" aria-label="Search users" autoComplete="off" />
          {q && (
            <button type="button" aria-label="Clear search" onClick={() => {
                setQ("");
                go({ q: "" });
              }}>
              <X size={14} />
            </button>
          )}
        </form>
      </div>
      {(q || segment) && (
        <p className="et-user-count">
          {total} {total === 1 ? "match" : "matches"}
          {segment && ` in ${SEGMENT_TABS.find((t) => t.value === segment)?.label.toLowerCase()}`}
        </p>
      )}
      {shown.length ? (
        <div className="et-table-wrap">
          <table className="et-table et-stack">
            <thead>
              <tr>
                <th>Customer</th>
                {showTeam || deleted ? <th>Role</th> : <th className="et-th-right">Spent</th>}
                {!showTeam && !deleted && (
                  <>
                    <th className="et-th-right">Orders</th>
                    <th className="et-th-right">Books</th>
                    <th className="et-th-right">Courses</th>
                    <th className="et-th-right">Calls</th>
                    <th>Last purchase</th>
                  </>
                )}
                <th>Status</th>
                <th>Joined</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((u) => (
                <tr key={u.id}>
                  <td data-main>
                    <Link href={`/admin/users/${u.id}`} className="et-cell-main">
                      <Avatar src={u.avatar} initial={(u.name || u.email).charAt(0).toUpperCase()} seed={u.name || u.email} className="et-avatar" />
                      <span>
                        <b>{u.name || "Unnamed"}</b>
                        <small>
                          {u.email}
                          {!u.confirmed && " · unconfirmed"}
                          {u.roles.some((r) => STAFF_ROLES.includes(r)) && ` · ${u.roles.filter((r) => STAFF_ROLES.includes(r)).map((r) => ROLE_LABELS[r]).join(", ")}`}
                        </small>
                      </span>
                    </Link>
                  </td>
                  {showTeam || deleted ? (
                    <td data-label="Role">
                      {deleted ? (
                        <span className="et-inline" style={{ gap: 4 }}>
                          {(u.roles.length > 1 ? u.roles.filter((r) => r !== "student") : u.roles).map((r) => (
                            <span key={r} className="et-tag">
                              {ROLE_LABELS[r]}
                            </span>
                          ))}
                        </span>
                      ) : (
                        <RoleSwitcher user={{ id: u.id, name: u.name, email: u.email, avatar: u.avatar, roles: u.roles }} self={u.id === adminId} />
                      )}
                    </td>
                  ) : (
                    <>
                      <td data-label="Spent" className="et-td-right">
                        <b>{u.spent ? compactMoney(u.spent) : "None"}</b>
                      </td>
                      <td data-label="Orders" className="et-td-right">{u.orders}</td>
                      <td data-label="Books" className="et-td-right">{u.books}</td>
                      <td data-label="Courses" className="et-td-right">{u.courses}</td>
                      <td data-label="Calls" className="et-td-right">{u.calls}</td>
                      <td data-label="Last purchase">{u.lastPurchase ? formatDate(u.lastPurchase) : "Never"}</td>
                    </>
                  )}
                  <td data-label="Status">
                    <Status value={u.status} />
                  </td>
                  <td data-label="Joined">{formatDate(u.joined)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <p className="et-empty">{q || segment ? "No users match." : "No users yet."}</p>
      )}
      {(first || next) && (
        <div className="et-pager">
          <span>{first ? "More results" : `Showing the first ${shown.length}`}</span>
          <div>
            {first && (
              <button type="button" className="et-btn et-btn-ghost et-btn-sm" onClick={() => go({ after: null })}>
                <ChevronLeft size={14} /> First page
              </button>
            )}
            {next && (
              <button type="button" className="et-btn et-btn-ghost et-btn-sm" onClick={() => go({ after: next })}>
                Next <ChevronRight size={14} />
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
