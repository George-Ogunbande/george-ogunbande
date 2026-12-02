import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin";
import { formatMoney } from "@/lib/format";
import { RateForm, RemoveRate } from "./RateForm";

export const metadata = { title: "Delivery fees" };

// The same countries buyers can pick at checkout (CheckoutForm.tsx), without "Other".
const COUNTRIES = ["Nigeria", "Ghana", "Kenya", "South Africa", "Rwanda", "Uganda", "Tanzania", "Egypt", "Cameroon", "Côte d'Ivoire", "Senegal", "Ethiopia", "Zambia", "United Kingdom", "United States", "Canada"];

export default function ShippingPage() {
  return (
    <div className="et-page">
      <div className="et-page-head">
        <div>
          <h1>Delivery fees</h1>
          <p>What buyers pay to have printed books delivered. One fee per order, set by country.</p>
        </div>
      </div>
      <Suspense fallback={<div className="et-skel" style={{ height: 360 }} />}>
        <Rates />
      </Suspense>
    </div>
  );
}

async function Rates() {
  const { db } = await requireAdmin("books");
  const { data } = await db.from("shipping_rates").select("id, country, fee_minor, currency").order("country");
  const rates = [...(data ?? [])].sort((a, b) => Number(a.country === "*") - Number(b.country === "*"));
  const everywhere = rates.some((r) => r.country === "*");
  return (
    <>
      <section className="et-card et-card-pad et-cp-sec">
        <h2>Add or change a fee</h2>
        <RateForm countries={COUNTRIES} />
      </section>
      <section className="et-card">
        {rates.length ? (
          <div className="et-table-wrap">
            <table className="et-table">
              <thead>
                <tr>
                  <th>Country</th>
                  <th>Fee per order</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {rates.map((r) => (
                  <tr key={r.id}>
                    <td>
                      <b>{r.country === "*" ? "Everywhere else" : r.country}</b>
                    </td>
                    <td>{r.fee_minor === 0 ? "Free" : formatMoney(r.fee_minor, r.currency)}</td>
                    <td style={{ textAlign: "right" }}>
                      <RemoveRate id={r.id} label={r.country === "*" ? "everywhere else" : r.country} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="et-card-pad et-muted">No delivery fees yet, so printed books can&apos;t be ordered. Add one above.</p>
        )}
        <p className="et-card-pad et-muted">
          {everywhere ? "Countries without their own fee use the Everywhere else fee." : "Printed books can only be ordered to the countries listed. Add an Everywhere else fee to deliver to any country."}
        </p>
      </section>
    </>
  );
}
