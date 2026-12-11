import "server-only";
import type Stripe from "stripe";
import { siteUrl } from "@/lib/email/site";
import { stripe, stripeReady } from "@/lib/stripe";

// Card payments for shop orders (books) and paid consulting calls, through Stripe Checkout. Amounts are in cents
// ("minor" units). Every payment carries our own reference (SC... for orders, CL... for calls) so the callback, the
// webhook and the reminder job can all match it back to the order or booking.
export const paymentsReady = stripeReady;

// What the order and booking code needs to know about a payment, whichever way we learned about it.
export type VerifiedTransaction = {
  status: "success" | "pending" | "abandoned" | "failed";
  reference: string;
  amount: number;
  currency: string;
  paid_at: string | null;
  channel: string;
  customer: { email: string };
  metadata?: { appointment_id?: unknown; order_id?: unknown } | null;
};

type Verified = { status: boolean; data?: VerifiedTransaction };

// Opens Stripe Checkout and returns its address, or null if it couldn't be started. `returnPath` is our callback
// route; Stripe sends the buyer there with ?reference=...&session_id=... once they've paid.
export async function createCheckout(input: {
  email: string;
  amountMinor: number;
  currency: string;
  reference: string;
  returnPath: string;
  cancelUrl: string;
  description: string;
  metadata: Record<string, string>;
}): Promise<string | null> {
  if (!paymentsReady() || input.amountMinor <= 0) return null;
  const site = siteUrl();
  const metadata = { ...input.metadata, reference: input.reference };
  try {
    const session = await stripe().checkout.sessions.create({
      mode: "payment",
      customer_email: input.email,
      client_reference_id: input.reference,
      line_items: [
        {
          quantity: 1,
          price_data: { currency: input.currency.toLowerCase(), unit_amount: input.amountMinor, product_data: { name: input.description.slice(0, 250) || "George Ogunbande" } },
        },
      ],
      metadata,
      payment_intent_data: { metadata, description: input.description.slice(0, 500) },
      success_url: `${site}${input.returnPath}?reference=${encodeURIComponent(input.reference)}&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: input.cancelUrl,
      // Matches the booking hold and the reminder schedule: an unpaid session closes after 30 minutes.
      expires_at: Math.floor(Date.now() / 1000) + 30 * 60,
    });
    return session.url ?? null;
  } catch (e) {
    console.error("stripe checkout failed:", e instanceof Error ? e.message : e);
    return null;
  }
}

function fromSession(s: Stripe.Checkout.Session, reference: string): VerifiedTransaction {
  const status = s.payment_status === "paid" || s.payment_status === "no_payment_required" ? "success" : s.status === "expired" ? "abandoned" : "pending";
  return {
    status,
    reference,
    amount: s.amount_total ?? 0,
    currency: (s.currency ?? "").toUpperCase(),
    paid_at: status === "success" ? new Date().toISOString() : null,
    channel: "card",
    customer: { email: s.customer_details?.email ?? s.customer_email ?? "" },
    metadata: (s.metadata ?? null) as VerifiedTransaction["metadata"],
  };
}

function fromIntent(pi: Stripe.PaymentIntent, reference: string): VerifiedTransaction {
  const status = pi.status === "succeeded" ? "success" : pi.status === "canceled" ? "abandoned" : pi.status === "requires_payment_method" && pi.last_payment_error ? "failed" : "pending";
  return {
    status,
    reference,
    amount: pi.amount_received || pi.amount,
    currency: pi.currency.toUpperCase(),
    paid_at: status === "success" ? new Date(pi.created * 1000).toISOString() : null,
    channel: "card",
    customer: { email: pi.receipt_email ?? "" },
    metadata: (pi.metadata ?? null) as VerifiedTransaction["metadata"],
  };
}

// A webhook's checkout session, as a transaction (only for our own order and call payments).
export function transactionFromSession(s: Stripe.Checkout.Session): VerifiedTransaction | null {
  const reference = s.metadata?.reference ?? s.client_reference_id ?? "";
  return /^(SC|CL)[A-Z0-9]{8,40}$/.test(reference) ? fromSession(s, reference) : null;
}

// Asks Stripe whether a payment went through. With the session id from the return address this is exact; without
// it (reminder emails, late checks) we look the payment up by our reference.
export async function verifyTransaction(reference: string, sessionId?: string | null): Promise<Verified> {
  if (!paymentsReady()) return { status: false };
  try {
    if (sessionId && /^cs_[\w]+$/.test(sessionId)) {
      const s = await stripe().checkout.sessions.retrieve(sessionId);
      if ((s.client_reference_id ?? s.metadata?.reference) !== reference) return { status: false };
      return { status: true, data: fromSession(s, reference) };
    }
    const found = await stripe().paymentIntents.search({ query: `metadata['reference']:'${reference.replace(/[^A-Z0-9]/g, "")}'`, limit: 1 });
    const pi = found.data[0];
    return pi ? { status: true, data: fromIntent(pi, reference) } : { status: true, data: { status: "abandoned", reference, amount: 0, currency: "", paid_at: null, channel: "card", customer: { email: "" } } };
  } catch (e) {
    console.error("stripe verify failed:", e instanceof Error ? e.message : e);
    return { status: false };
  }
}
