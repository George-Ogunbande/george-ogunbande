"use server";

import { randomBytes } from "node:crypto";
import { createAdminClient } from "@/lib/supabase/admin";
import { QUESTION_COUNT } from "@/lib/scorecard";

// Saved scorecard progress (migration 0019). The token is the private resume link; it works for 30 days.
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TOKEN = /^[A-Za-z0-9_-]{20,64}$/;
const clip = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "");
// scorecard_progress is newer than the generated types; typed loosely here.
const table = () => createAdminClient().from("scorecard_progress" as never) as unknown as ReturnType<ReturnType<typeof createAdminClient>["from"]>;

type Answers = (number | null)[];
const validAnswers = (a: unknown): a is Answers => Array.isArray(a) && a.length === QUESTION_COUNT && a.every((x) => x === null || x === 0 || x === 1 || x === 2);

export async function startScorecard(input: { first: string; email: string; remind: boolean; utm?: Record<string, string> | null }): Promise<{ token?: string; error?: string }> {
  const first = clip(input?.first, 80);
  const email = clip(input?.email, 140).toLowerCase();
  if (!first) return { error: "Please tell us your first name." };
  if (!EMAIL.test(email)) return { error: "Please enter a valid email address." };
  const utm: Record<string, string> = {};
  for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]) {
    const v = input.utm?.[k];
    if (typeof v === "string" && v) utm[k] = v.slice(0, 100);
  }
  const token = randomBytes(24).toString("base64url");
  const remind = input.remind === true;
  const { error } = await table().insert({
    token,
    first_name: first,
    email,
    remind,
    remind_consent_at: remind ? new Date().toISOString() : null,
    answers: Array(QUESTION_COUNT).fill(null),
    utm: Object.keys(utm).length ? utm : null,
  } as never);
  return error ? { error: "We couldn't save your details just now. You can still take the scorecard." } : { token };
}

export async function saveScorecardProgress(token: string, answers: Answers, step: number): Promise<{ ok: boolean }> {
  if (!TOKEN.test(token ?? "") || !validAnswers(answers)) return { ok: false };
  const { error } = await table()
    .update({ answers, step: Math.max(1, Math.min(QUESTION_COUNT, Math.floor(step) || 1)), updated_at: new Date().toISOString() } as never)
    .eq("token", token)
    .is("completed_at", null)
    .gt("expires_at", new Date().toISOString());
  return { ok: !error };
}

export type Resumed = { token: string; first: string; email: string; remind: boolean; answers: Answers; step: number; completed: boolean };

export async function loadScorecard(token: string): Promise<Resumed | null> {
  if (!TOKEN.test(token ?? "")) return null;
  const { data } = await table().select("token, first_name, email, remind, answers, step, completed_at, expires_at").eq("token", token).maybeSingle();
  const row = data as { token: string; first_name: string; email: string; remind: boolean; answers: unknown; step: number; completed_at: string | null; expires_at: string } | null;
  if (!row || new Date(row.expires_at).getTime() < Date.now()) return null;
  return {
    token: row.token,
    first: row.first_name,
    email: row.email,
    remind: row.remind,
    answers: validAnswers(row.answers) ? row.answers : Array(QUESTION_COUNT).fill(null),
    step: row.step,
    completed: !!row.completed_at,
  };
}

export async function unsubscribeScorecard(token: string): Promise<boolean> {
  if (!TOKEN.test(token ?? "")) return false;
  const { error } = await table().update({ remind: false, unsubscribed_at: new Date().toISOString() } as never).eq("token", token);
  return !error;
}
