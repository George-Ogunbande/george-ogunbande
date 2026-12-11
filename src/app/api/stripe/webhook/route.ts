import { NextResponse, type NextRequest } from "next/server";
import type Stripe from "stripe";
import { markRefunded, recordCheckout, stripe, syncSubscription } from "@/lib/stripe";

// Stripe webhook. In the Stripe dashboard, point an endpoint at /api/stripe/webhook with the events
// checkout.session.completed, customer.subscription.updated, customer.subscription.deleted and charge.refunded,
// and put its signing secret in STRIPE_WEBHOOK_SECRET.
export async function POST(req: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const sig = req.headers.get("stripe-signature");
  if (!secret || !sig) return NextResponse.json({ error: "not configured" }, { status: 400 });

  let event: Stripe.Event;
  try {
    event = stripe().webhooks.constructEvent(await req.text(), sig, secret);
  } catch {
    return NextResponse.json({ error: "bad signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed":
      case "checkout.session.async_payment_succeeded":
        await recordCheckout(event.data.object);
        break;
      case "customer.subscription.updated":
      case "customer.subscription.deleted":
        await syncSubscription(event.data.object);
        break;
      case "charge.refunded": {
        const pi = event.data.object.payment_intent;
        if (event.data.object.refunded && pi) await markRefunded(typeof pi === "string" ? pi : pi.id);
        break;
      }
    }
  } catch (e) {
    console.error("stripe webhook failed:", event.type, e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "failed" }, { status: 500 });
  }
  return NextResponse.json({ received: true });
}
