import { PageHead } from "@/components/dash/ui";
import { CartView } from "@/app/(public)/cart/CartView";

export const metadata = { title: "Your cart" };

// The cart inside the account area, so buyers never leave it.
export default function CartInApp() {
  return (
    <div className="et-page">
      <PageHead title="Your cart" sub="Review what you're buying, then check out." />
      <CartView />
    </div>
  );
}
