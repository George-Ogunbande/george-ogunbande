import "server-only";
import { after } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Json } from "@/lib/database.types";
import { WORDING } from "./consents";
import { dispatchOutbox } from "./outbox";
import { plan, type Row } from "./routing";

const commit = (p: Record<string, unknown>) => createAdminClient().rpc("ce_commit", { p: p as unknown as Json });

// Saves an opt-in with the version of the words shown beside it, and queues the matching Brevo list. Call only when
// the person ticked the box or used a sign-up form of their own accord. Returns false if it could not be saved.
export async function grantConsent(c: { email: string; firstName?: string | null; wording: keyof typeof WORDING & string; source: string }) {
  const { scope } = WORDING[c.wording];
  const { error } = await commit({ email: c.email, first_name: c.firstName ?? null, consents: [{ scope, source: c.source, version: c.wording, outbox: plan.granted(scope) }] });
  if (error) console.error("consent not saved:", scope, error.message);
  else after(() => dispatchOutbox());
  return !error;
}

// Queues Brevo work for something that has already been saved elsewhere (a paid order, a verified payment).
export async function queueFor(email: string, outbox: Row[], firstName?: string | null) {
  const { error } = await commit({ email, first_name: firstName ?? null, outbox });
  if (error) console.error("brevo work not queued:", error.message);
  else after(() => dispatchOutbox());
}
