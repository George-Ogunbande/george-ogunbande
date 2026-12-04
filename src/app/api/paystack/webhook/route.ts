import { NextResponse, type NextRequest } from "next/server";
import { fulfillOrder } from "@/lib/data/checkout";
import { CALL_REF, fulfillAppointment } from "@/lib/data/appointment-payments";
import { validSignature, verifyTransaction } from "@/lib/paystack";

// Paystack's server-to-server notice. Covers buyers who close the tab before returning to the platform.
// Set this URL in Paystack → Settings → API Keys & Webhooks: https://YOUR-DOMAIN/api/paystack/webhook
export async function POST(request: NextRequest) {
  const raw = await request.text();
  if (!validSignature(raw, request.headers.get("x-paystack-signature"))) return NextResponse.json({ error: "Bad signature" }, { status: 401 });
  let event: { event?: string; data?: { reference?: string } };
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Bad payload" }, { status: 400 });
  }
  if (event.event === "charge.success" && typeof event.data?.reference === "string" && event.data.reference.length <= 100) {
    // Re-check with Paystack rather than trusting the payload's amounts.
    const verified = await verifyTransaction(event.data.reference);
    if (verified.status && verified.data) {
      // Paid calls (CL...) and shop orders (SC...) share this one webhook.
      if (CALL_REF.test(event.data.reference)) await fulfillAppointment(verified.data);
      else await fulfillOrder(verified.data);
    }
  }
  return NextResponse.json({ received: true });
}
