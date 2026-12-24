import { NextResponse, type NextRequest } from "next/server";
import { emailConfigured } from "@/lib/email/send";
import { runSequence } from "@/lib/data/workshop";

// Client Engine workshop emails (reminders, offer, replay). Called every 10 minutes by a scheduled job with
// "Authorization: Bearer <CRON_SECRET>" (see supabase/cron.sql). Each email is claimed with a unique row first, so two
// overlapping runs never send the same email twice.
export const maxDuration = 60;

export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  // While delivery is off, reminders keep their place instead of being used up.
  if (!emailConfigured()) return NextResponse.json({ held: true });
  const sent = await runSequence();
  return NextResponse.json({ ok: true, sent });
}
