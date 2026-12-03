import { NextResponse, type NextRequest } from "next/server";
import { getAppointmentByToken } from "@/lib/data/appointments";
import { icsFile } from "@/lib/scheduling";
import { siteUrl } from "@/lib/email/site";

// GET /api/consult/<token>/ics: a calendar file for the booking. The private token in the address is the access check.
export async function GET(_request: NextRequest, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const a = await getAppointmentByToken(token);
  if (!a || a.status !== "confirmed") return new NextResponse("Not found", { status: 404 });
  const body = icsFile({
    id: a.id,
    title: a.title,
    startsAt: a.starts_at,
    endsAt: a.ends_at,
    description: `Manage your booking: ${siteUrl()}/consult/manage/${a.manage_token}`,
    url: a.meeting_link,
  });
  return new NextResponse(body, {
    headers: { "Content-Type": "text/calendar; charset=utf-8", "Content-Disposition": 'attachment; filename="booking.ics"', "Cache-Control": "private, no-store" },
  });
}
