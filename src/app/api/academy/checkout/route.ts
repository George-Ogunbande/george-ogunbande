import { NextResponse, type NextRequest } from "next/server";
import { siteUrl } from "@/lib/email/site";
import { getViewer } from "@/lib/academy/server";
import { isLive, programOpen } from "@/lib/academy/catalog";
import { getAcademy } from "@/lib/academy/content";
import { createAdminClient } from "@/lib/supabase/admin";
import { stripe, stripeReady } from "@/lib/stripe";

// Starts a Stripe Checkout for Pro (one course), All-Access (monthly or yearly) or the program. Posted from the
// course pages. Buyers need a free account first, so access can be attached to it.
export async function POST(req: NextRequest) {
  const fd = await req.formData();
  const plan = String(fd.get("plan") ?? "");
  const slug = String(fd.get("course") ?? "");
  const interval = fd.get("interval") === "year" ? "year" : "month";
  const { courses, prices: PRICES } = await getAcademy();
  const course = slug ? (courses.find((c) => c.slug === slug) ?? null) : null;
  const back = course ? `/courses/${course.slug}` : "/courses";
  const to = (path: string) => NextResponse.redirect(new URL(path, siteUrl()), 303);

  if (!["pro", "all_access", "program"].includes(plan)) return to(back);
  if (plan === "pro" && (!course || !isLive(course))) return to("/courses");
  if (plan === "program" && !programOpen(courses)) return to("/courses#pricing");

  const viewer = await getViewer();
  if (!viewer) return to(`/signup?next=${encodeURIComponent(`${back}?buy=${plan}${plan === "all_access" ? `&interval=${interval}` : ""}`)}`);
  if (!stripeReady()) return to(`${back}?checkout=unavailable`);

  // Reuse the learner's Stripe customer so their purchases and subscription sit together.
  const { data: prior } = await createAdminClient().from("academy_access").select("stripe_customer").eq("user_id", viewer.id).not("stripe_customer", "is", null).limit(1).maybeSingle();

  const name =
    plan === "pro" ? `Pro: ${course!.title}` : plan === "program" ? "Customer Growth Program" : `All-Access (${interval === "year" ? "yearly" : "monthly"})`;
  const amount = plan === "pro" ? PRICES.pro : plan === "program" ? PRICES.program : interval === "year" ? PRICES.allAccessYear : PRICES.allAccessMonth;
  const metadata = { user_id: viewer.id, plan, course: plan === "pro" ? course!.slug : "", interval: plan === "all_access" ? interval : "" };
  const base = siteUrl();

  try {
    const session = await stripe().checkout.sessions.create({
      mode: plan === "all_access" ? "subscription" : "payment",
      line_items: [
        {
          quantity: 1,
          price_data: {
            currency: PRICES.currency,
            unit_amount: amount,
            product_data: { name, description: "Autopilot Academy by George Ogunbande. 14-day refund." },
            ...(plan === "all_access" ? { recurring: { interval } } : {}),
          },
        },
      ],
      ...(prior?.stripe_customer ? { customer: prior.stripe_customer } : { customer_email: viewer.email }),
      ...(plan !== "all_access" && !prior?.stripe_customer ? { customer_creation: "always" as const } : {}),
      client_reference_id: viewer.id,
      metadata,
      ...(plan === "all_access" ? { subscription_data: { metadata } } : { payment_intent_data: { metadata } }),
      allow_promotion_codes: true,
      success_url: `${base}${back}?paid=${plan}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}${back}`,
    });
    return to(session.url ?? back);
  } catch (e) {
    console.error("academy checkout failed:", e instanceof Error ? e.message : e);
    return to(`${back}?checkout=failed`);
  }
}
