import { NextResponse, type NextRequest } from "next/server";
import { dispatchOutbox } from "@/lib/brevo/outbox";

export const maxDuration = 60;

// Sends queued Brevo work that has come due. Called every 5 minutes by pg_cron (migration 0021) with
// "Authorization: Bearer <CRON_SECRET>". Does nothing while delivery is off.
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json(await dispatchOutbox(25_000));
}
