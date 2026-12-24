import { createHash, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { RANK, parseEvent, type Delivery } from "@/lib/brevo/events";
import { markBlocked } from "@/lib/brevo/outbox";
import { createAdminClient } from "@/lib/supabase/admin";

// Delivery events from Brevo: updates the email log (Admin > Emails) and, for unsubscribes, bounces and spam reports,
// ends that person's permissions here too. Create one transactional and one marketing webhook in Brevo pointing at this
// address, each with the bearer token stored in BREVO_WEBHOOK_TOKEN. Safe to receive twice or out of order.
const digest = (s: string) => createHash("sha256").update(s).digest();

export async function POST(request: NextRequest) {
  const secret = process.env.BREVO_WEBHOOK_TOKEN;
  if (!secret) return NextResponse.json({ error: "Not set up" }, { status: 503 });
  if (!timingSafeEqual(digest(request.headers.get("authorization") ?? ""), digest(`Bearer ${secret}`))) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const raw = await request.text();
  if (raw.length > 1_000_000) return NextResponse.json({ error: "Too large" }, { status: 413 });
  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }
  const db = createAdminClient();
  let updated = 0;
  for (const item of (Array.isArray(body) ? body : [body]).slice(0, 1000)) {
    const e = parseEvent(item);
    if (!e) continue;
    if (e.messageId && (e.delivery || e.opened || e.clicked)) {
      const { data: row, error } = await db.from("email_log").select("id, delivery, opened_at, clicked_at").eq("provider_id", e.messageId).limit(1).maybeSingle();
      // Answering with an error makes Brevo send the event again.
      if (error) return NextResponse.json({ error: "Try again" }, { status: 500 });
      if (row) {
        const patch: { delivery?: string; delivery_at?: string; opened_at?: string; clicked_at?: string } = {};
        const old = row.delivery as Delivery | null;
        if (e.delivery && (!old || RANK[e.delivery] > RANK[old])) Object.assign(patch, { delivery: e.delivery, delivery_at: e.at });
        // Opening or clicking proves it was delivered.
        if ((e.opened || e.clicked) && (!old || RANK[old] < RANK.delivered)) Object.assign(patch, { delivery: "delivered", delivery_at: e.at });
        if ((e.opened || e.clicked) && !row.opened_at) patch.opened_at = e.at;
        if (e.clicked && !row.clicked_at) patch.clicked_at = e.at;
        if (Object.keys(patch).length) {
          await db.from("email_log").update(patch).eq("id", row.id);
          updated++;
        }
      }
    }
    if (e.stop && e.email) {
      const { error } = await markBlocked(e.email, e.stop, "brevo_webhook");
      if (error) return NextResponse.json({ error: "Try again" }, { status: 500 });
      await db.from("workshop_contacts").update({ unsubscribed_at: new Date().toISOString() }).eq("email", e.email).is("unsubscribed_at", null);
    }
  }
  return NextResponse.json({ ok: true, updated });
}
