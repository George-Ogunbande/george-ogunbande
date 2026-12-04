import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { sessionUser } from "@/lib/supabase/session";
import { CheckoutForm, type Prefill } from "@/app/(public)/checkout/CheckoutForm";

// Signed-in buyers start with their name, email and saved billing country filled in. A ?coupon= code from a shared
// link is applied once the cart is priced. Used by the public checkout and the one inside the account area.
export async function CheckoutLoader({ coupon }: { coupon?: string }) {
  const viewer = await sessionUser(await createClient());
  let prefill: Prefill | null = null;
  if (viewer) {
    const db = createAdminClient();
    const [{ data: profile }, { data: billing }] = await Promise.all([
      db.from("profiles").select("full_name").eq("id", viewer.id).maybeSingle(),
      db.from("billing_details").select("name, country, city").eq("user_id", viewer.id).maybeSingle(),
    ]);
    const [first = "", ...rest] = (billing?.name || profile?.full_name || "").trim().split(/\s+/);
    prefill = { firstName: first, lastName: rest.join(" "), email: viewer.email, country: billing?.country ?? "", state: billing?.city ?? "" };
  }
  return <CheckoutForm prefill={prefill} initialCoupon={(coupon ?? "").slice(0, 32).toUpperCase()} />;
}
