import { NextResponse, type NextRequest } from "next/server";
import { unsubscribeScorecard } from "@/app/(public)/scorecard/progress-actions";

// One-click unsubscribe (RFC 8058) from the List-Unsubscribe header of scorecard reminders.
export async function POST(request: NextRequest) {
  const ok = await unsubscribeScorecard(request.nextUrl.searchParams.get("t") ?? "");
  return new NextResponse(null, { status: ok ? 200 : 400 });
}
