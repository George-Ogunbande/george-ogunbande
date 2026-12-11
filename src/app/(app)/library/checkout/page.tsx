import { Suspense } from "react";
import { PageHead } from "@/components/dash/ui";
import { CheckoutLoader } from "@/components/market/CheckoutLoader";

export const metadata = { title: "Checkout" };

type Props = { searchParams: Promise<{ coupon?: string }> };

export default function CheckoutInApp({ searchParams }: Props) {
  return (
    <div className="et-page">
      <PageHead title="Checkout" sub="Secure payment by Paystack." />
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
