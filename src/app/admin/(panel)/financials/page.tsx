import Link from "next/link";
import { ArrowDownRight, Banknote, ReceiptText, TicketPercent, Wallet } from "lucide-react";
import { PageHead, Stat, Status } from "@/components/dash/ui";
import { BarChart } from "@/components/dash/BarChart";
import { requireAdmin } from "@/lib/admin";
import { monthLabel } from "@/lib/data/admin";
import { compactMoney, formatMoney } from "@/lib/format";

export const metadata = { title: "Financials" };

export default async function Financials() {
  const { db } = await requireAdmin("financials");
  // The database returns at most 1,000 rows a request, so read the payments in pages to keep the totals exact.
  const readTotals = async () => {
    const rows: { amount_minor: number; discount_minor: number; status: string; course_id: string | null; book_id: string | null; academy_course: string | null; academy_plan: string | null; item_label: string | null; course: { title: string } | null; book: { title: string } | null }[] = [];
    for (let from = 0; ; from += 1000) {
      const { data } = await db
        .from("payments")
        .select("amount_minor, discount_minor, status, course_id, book_id, academy_course, academy_plan, item_label, course:courses(title), book:books(title)")
        .order("created_at")
        .range(from, from + 999);
      rows.push(...(data ?? []));
      if ((data?.length ?? 0) < 1000) return rows;
    }
  };
  const [{ data: monthly }, totals, { data: recent }] = await Promise.all([
    db.rpc("admin_monthly_revenue", { p_months: 12 }),
    readTotals(),
    db
      .from("payments")
      .select("id, amount_minor, currency, status, provider, reference, paid_at, created_at, buyer:profiles!payments_user_id_fkey(full_name), course:courses(title), book:books(title), item_label")
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  const ok = totals.filter((p) => p.status === "success");
  const gross = ok.reduce((n, p) => n + p.amount_minor, 0);
  const discounts = ok.reduce((n, p) => n + p.discount_minor, 0);
  const refunded = totals.filter((p) => p.status === "refunded").reduce((n, p) => n + p.amount_minor, 0);
  const months = monthly ?? [];
  const thisMonth = months.at(-1)?.gross_minor ?? 0;

  // Best sellers by revenue, courses and books together.
  const byCourse = new Map<string, { title: string; sales: number; revenue: number; href: string }>();
  for (const p of ok) {
    // Course purchases group by course (Pro) or by plan (All-Access, program).
    const id = p.course_id ?? p.book_id ?? (p.academy_plan ? (p.academy_course ?? p.academy_plan) : null);
    if (!id) continue;
    const title = p.academy_plan ? (p.academy_plan === "pro" ? (p.item_label ?? "Pro") : p.academy_plan === "program" ? "Customer Growth Program" : "All-Access") : (p.course?.title ?? p.book?.title ?? "Item");
    const href = p.book_id ? `/admin/books/${id}` : p.academy_course ? `/admin/courses/${p.academy_course}` : "/admin/courses/academy";
    const row = byCourse.get(id) ?? { title, sales: 0, revenue: 0, href };
    row.sales += 1;
    row.revenue += p.amount_minor;
    byCourse.set(id, row);
  }
  const top = [...byCourse.entries()].sort((a, b) => b[1].revenue - a[1].revenue).slice(0, 8);

  return (
    <div className="et-page">
      <PageHead title="Financials" sub="Course and book sales, coupons and refunds.">
        <Link href="/admin/financials/payments" className="et-btn et-btn-ghost">
          All payments
        </Link>
      </PageHead>

      <div className="et-stats" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(190px,1fr))" }}>
        <Stat label="Gross revenue" value={compactMoney(gross)} icon={Wallet} />
        <Stat label="This month" value={compactMoney(thisMonth)} icon={Banknote} />
        <Stat label="Sales" value={ok.length} icon={ReceiptText} />
        <Stat label="Coupon discounts" value={compactMoney(discounts)} icon={TicketPercent} />
        <Stat label="Refunded" value={compactMoney(refunded)} icon={ArrowDownRight} />
      </div>

      <section className="et-card">
        <div className="et-card-head">
          <h2>Gross revenue by month</h2>
        </div>
        <BarChart
          data={months.map((m) => ({
            label: monthLabel(m.month),
            value: m.gross_minor,
            tip: `${monthLabel(m.month)}: ${formatMoney(m.gross_minor)} from ${m.sales} ${m.sales === 1 ? "sale" : "sales"}`,
          }))}
          format={compactMoney}
          height={200}
        />
      </section>

      <div className="et-grid-2">
        <section className="et-card">
          <div className="et-card-head">
            <h2>Recent payments</h2>
            <Link href="/admin/financials/payments">See all</Link>
          </div>
          {recent?.length ? (
            <table className="et-table">
              <tbody>
                {recent.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <b>{p.buyer?.full_name || "Unknown buyer"}</b>
                      <small>{p.item_label ?? p.course?.title ?? p.book?.title ?? "Sale"}</small>
                    </td>
                    <td className="et-money et-td-right">{formatMoney(p.amount_minor, p.currency)}</td>
                    <td>
                      <Status value={p.status} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="et-empty">No payments yet. Record bank transfers under All payments.</p>
          )}
        </section>
        <section className="et-card">
          <div className="et-card-head">
            <h2>Best sellers</h2>
          </div>
          {top.length ? (
            <table className="et-table">
              <tbody>
                {top.map(([id, c]) => (
                  <tr key={id}>
                    <td>
                      <Link href={c.href}>
                        <b>{c.title}</b>
                      </Link>
                      <small>
                        {c.sales} {c.sales === 1 ? "sale" : "sales"}
                      </small>
                    </td>
                    <td className="et-money et-td-right">{formatMoney(c.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="et-empty">No sales yet.</p>
          )}
        </section>
      </div>
    </div>
  );
}
