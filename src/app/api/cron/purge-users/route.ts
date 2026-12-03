import { NextResponse, type NextRequest } from "next/server";
import { purgeExpiredUsers } from "@/lib/data/account-purge";
import { createAdminClient } from "@/lib/supabase/admin";

// Erases accounts that were deleted more than 30 days ago. Called once a day by a scheduled job with
// "Authorization: Bearer <CRON_SECRET>" (see supabase/cron.sql).
export async function GET(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const erased = await purgeExpiredUsers(createAdminClient());
  return NextResponse.json({ erased });
}
