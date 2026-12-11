import { NextResponse } from "next/server";
import { siteUrl } from "@/lib/email/site";
import { getViewer } from "@/lib/academy/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { stripe, stripeReady } from "@/lib/stripe";

// "Manage subscription": opens Stripe's billing portal, where All-Access members can cancel or change their card.
export async function POST() {
  const viewer = await getViewer();
  if (!viewer) return NextResponse.redirect(new URL("/login?next=/courses", siteUrl()), 303);
  const { data } = await createAdminClient().from("academy_access").select("stripe_customer").eq("user_id", viewer.id).not("stripe_customer", "is", null).limit(1).maybeSingle();
  if (!stripeReady() || !data?.stripe_customer) return NextResponse.redirect(new URL("/courses", siteUrl()), 303);
  const portal = await stripe().billingPortal.sessions.create({ customer: data.stripe_customer, return_url: `${siteUrl()}/courses` });
  return NextResponse.redirect(portal.url, 303);
}
