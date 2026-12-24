import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { publicOrigin } from "@/lib/brevo/config";
import { createAdminClient } from "@/lib/supabase/admin";

// Private scorecard links. The token is random, only its SHA-256 hash is stored, and it sits after the # in the
// address, so browsers never send it to a server and it stays out of access logs, referrers and analytics.
const DAYS = 30;
export const hashOf = (token: string) => createHash("sha256").update(token).digest("hex");
export const TOKEN = /^[A-Za-z0-9_-]{36,64}$/;

export function newToken() {
  const token = randomBytes(32).toString("base64url");
  return { token, link: { hash: hashOf(token), purpose: "resume", expires_at: new Date(Date.now() + DAYS * 86_400_000).toISOString() } };
}

export const resumeUrl = (token: string) => `${publicOrigin()}/scorecard#resume-${token}`;

// A fresh working link for an attempt. Links already handed out keep working until they expire.
export async function mintLink(attempt: string) {
  const { token, link } = newToken();
  const { error } = await createAdminClient().from("ce_links").insert({ ...link, attempt });
  if (error) throw new Error("Couldn't save a new scorecard link");
  return resumeUrl(token);
}

export async function attemptFor(token: unknown, purpose: "resume" | "stop") {
  if (typeof token !== "string" || !TOKEN.test(token)) return null;
  const { data } = await createAdminClient()
    .from("ce_links")
    .select("ce_attempts!inner(id, email, answers, finished, stopped, remind, enabled)")
    .eq("hash", hashOf(token))
    .eq("purpose", purpose)
    .gt("expires_at", new Date().toISOString())
    .maybeSingle();
  return data?.ce_attempts ?? null;
}
