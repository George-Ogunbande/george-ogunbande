import { NextResponse, type NextRequest } from "next/server";
import type Stripe from "stripe";
import { markRefunded, recordCheckout, recordRenewal, stripe, syncSubscription } from "@/lib/stripe";
import { transactionFromSession } from "@/lib/payments";
import { fulfillOrder } from "@/lib/data/checkout";
import { CALL_REF, fulfillAppointment } from "@/lib/data/appointment-payments";

// Stripe webhook for every payment on the site: academy purchases, book orders and paid consulting calls. In the
// Stripe dashboard, point an endpoint at /api/stripe/webhook with the events
// checkout.session.completed, invoice.paid, customer.subscription.updated, customer.subscription.deleted and charge.refunded,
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
      case "checkout.session.async_payment_succeeded": {
        // Book orders (SC...) and paid calls (CL...) carry our reference; everything else is an academy purchase.
        const tx = transactionFromSession(event.data.object);
        if (tx) {
          if (CALL_REF.test(tx.reference)) await fulfillAppointment(tx);
          else await fulfillOrder(tx);
        } else await recordCheckout(event.data.object);
        break;
      }
      case "invoice.paid":
        await recordRenewal(event.data.object);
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
