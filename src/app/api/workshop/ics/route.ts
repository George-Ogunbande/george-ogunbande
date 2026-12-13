import { NextResponse } from "next/server";
import { connection } from "next/server";
import { getCE } from "@/lib/data/workshop";
import { icsFile } from "@/lib/scheduling";
import { siteUrl } from "@/lib/email/site";

// GET /api/workshop/ics: the next Client Engine workshop as a calendar file (Apple Calendar, Outlook).
export async function GET() {
  await connection();
  const CE = await getCE();
  if (!CE.startsAt) return new NextResponse("No workshop is scheduled yet.", { status: 404 });
  const start = new Date(CE.startsAt);
  const body = icsFile({
    id: `workshop-${start.getTime()}`,
    title: "The Client Engine workshop (live on Zoom)",
    startsAt: start.toISOString(),
    endsAt: new Date(start.getTime() + 2 * 3_600_000).toISOString(),
    description: `Your Zoom link is in your inbox from info@georgeogunbande.com. Bring one number: roughly how many leads you got last month. ${siteUrl()}/client-engine/workshop`,
    url: null,
  });
  return new NextResponse(body, {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'attachment; filename="client-engine-workshop.ics"', "Cache-Control": "no-store" },
  });
}
