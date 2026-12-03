"use client";
import { useDeferredValue, useEffect, useMemo, useRef, useState, useTransition } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ChevronLeft, ChevronRight, Loader2, Search, X } from "lucide-react";
import { Avatar } from "@/components/dash/Avatar";
import { Status } from "@/components/dash/ui";
import { compactMoney, formatDate } from "@/lib/format";
import { ROLE_LABELS, STAFF_ROLES, type AppRole } from "@/lib/roles";
import { RoleSwitcher } from "./RoleSwitcher";
import { SEGMENT_TABS, type Segment } from "./tabs";

const PAGE = 25;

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
  // true: every account is loaded and filtered here as you type. false: rows are one server-searched page.
  local: boolean;
  serverTotal: number;
  initial: { q: string; segment?: Segment; page: number };
  deleted: boolean;
  adminId: string;
};

// Lowercase, accents off, so "adegboye" finds "Adégboyè".
const fold = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
const isTeam = (u: UserRow) => u.roles.some((r) => STAFF_ROLES.includes(r));
const fits = (u: UserRow, segment?: Segment) =>
  !segment || (segment === "team" ? isTeam(u) : segment === "buyers" ? u.orders > 0 : u.orders === 0 && !isTeam(u));

export function UsersTable({ rows, local, serverTotal, initial, deleted, adminId }: Props) {
  const router = useRouter();
  const path = usePathname();
  const params = useSearchParams();
  const [q, setQ] = useState(initial.q);
  const [segment, setSegment] = useState<Segment | undefined>(initial.segment);
  const [page, setPage] = useState(initial.page);
  const [pending, start] = useTransition();
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const deferredQ = useDeferredValue(q);

  // Search text for each row, built once per load.
  const haystack = useMemo(() => new Map(rows.map((u) => [u.id, fold(`${u.name} ${u.email}`)])), [rows]);

  const matches = useMemo(() => {
    if (!local) return rows;
    const words = fold(deferredQ.trim()).split(/\s+/).filter(Boolean);
    return rows.filter((u) => fits(u, segment) && words.every((w) => haystack.get(u.id)!.includes(w)));
  }, [rows, local, deferredQ, segment, haystack]);

  const total = local ? matches.length : serverTotal;
  const pages = Math.max(1, Math.ceil(total / PAGE));
  const current = Math.min(page, pages);
  const shown = local ? matches.slice((current - 1) * PAGE, current * PAGE) : rows;
  const showTeam = segment === "team";

  // Mirrors the filters into the URL so the view can be shared or reloaded.
  function urlFor(next: { q?: string; segment?: Segment; page?: number }) {
    const p = new URLSearchParams(params.toString());
    const set = (k: string, v: string | number | undefined) => (v ? p.set(k, String(v)) : p.delete(k));
    set("q", next.q?.trim());
    set("segment", next.segment);
    set("page", next.page && next.page > 1 ? next.page : undefined);
    return `${path}${p.size ? `?${p}` : ""}`;
  }

  function update(next: { q: string; segment?: Segment; page: number }) {
    setQ(next.q);
    setSegment(next.segment);
    setPage(next.page);
    clearTimeout(timer.current);
    const url = urlFor(next);
    if (local) window.history.replaceState(null, "", url);
    // Server mode: wait for a pause in typing, but page changes go straight away.
    else if (next.q !== q) timer.current = setTimeout(() => start(() => router.replace(url, { scroll: false })), 250);
    else start(() => router.replace(url, { scroll: false }));
  }

  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <section className="et-card">
      <div className="et-filters">
        {/* The segments need every account in the browser, so past that size only search is offered. */}
        {local && (
          <div className="et-tabs">
            {SEGMENT_TABS.map((t) => (
              <button key={t.label} type="button" className={t.value === segment ? "is-on" : ""} onClick={() => update({ q, segment: t.value, page: 1 })}>
                {t.label}
              </button>
            ))}
          </div>
        )}
        <form role="search" className="et-user-search" onSubmit={(e) => e.preventDefault()}>
          {pending ? <Loader2 size={15} className="et-spin" /> : <Search size={15} />}
          <input value={q} onChange={(e) => update({ q: e.target.value, segment, page: 1 })} className="et-input" placeholder="Search name or email" aria-label="Search customers" autoComplete="off" />
          {q && (
            <button type="button" aria-label="Clear search" onClick={() => update({ q: "", segment, page: 1 })}>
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
        <p className="et-empty">{q || segment ? "No customers match." : "No customers yet."}</p>
      )}
      {pages > 1 && (
        <div className="et-pager">
          <span>
            Page {current} of {pages}
          </span>
          <div>
            {current > 1 && (
              <button type="button" className="et-btn et-btn-ghost et-btn-sm" onClick={() => update({ q, segment, page: current - 1 })}>
                <ChevronLeft size={14} /> Prev
              </button>
            )}
            {current < pages && (
              <button type="button" className="et-btn et-btn-ghost et-btn-sm" onClick={() => update({ q, segment, page: current + 1 })}>
                Next <ChevronRight size={14} />
              </button>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
