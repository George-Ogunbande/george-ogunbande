import { NextResponse, type NextRequest } from "next/server";
import { CALL_REF, fulfillAppointment } from "@/lib/data/appointment-payments";
import { verifyTransaction } from "@/lib/paystack";

// Where Paystack sends someone after they pay for a call. We ask Paystack directly whether the charge went through;
// the address alone is never trusted.
export async function GET(request: NextRequest) {
  const reference = request.nextUrl.searchParams.get("reference") ?? request.nextUrl.searchParams.get("trxref") ?? "";
  const to = (path: string) => NextResponse.redirect(new URL(path, request.url));
  if (!CALL_REF.test(reference)) return to("/consult");

  const verified = await verifyTransaction(reference);
  if (verified.status && verified.data) {
    const res = await fulfillAppointment(verified.data);
    if (res.token) return to(`/consult/manage/${res.token}?${res.ok ? "new=1" : res.reason === "time taken" ? "payment=late" : "payment=failed"}`);
  }
  return to("/consult");
}
