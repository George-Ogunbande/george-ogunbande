import { NextResponse, type NextRequest } from "next/server";
import { sendScorecardReminders } from "@/lib/scorecard-reminders";

// Scorecard reminders that have come due. Called every 10 minutes by pg_cron (migration 0019) with
// "Authorization: Bearer <CRON_SECRET>".
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  return NextResponse.json({ sent: await sendScorecardReminders() });
}
