import { Suspense } from "react";
import type { Metadata } from "next";
import { CheckoutLoader } from "@/components/market/CheckoutLoader";

export const metadata: Metadata = { title: "Checkout", robots: { index: false } };

type Props = { searchParams: Promise<{ coupon?: string }> };

export default function CheckoutPage({ searchParams }: Props) {
  return (
    <div className="et-mkt">
      <section className="et-mkt-hero is-tight et-shop-hero">
        <h1>Checkout</h1>
      </section>
      <Suspense fallback={<div className="et-skel" style={{ height: 520 }} />}>
        <Checkout searchParams={searchParams} />
      </Suspense>
    </div>
  );
}

async function Checkout({ searchParams }: Props) {
  const { coupon } = await searchParams;
  return <CheckoutLoader coupon={coupon} />;
}
