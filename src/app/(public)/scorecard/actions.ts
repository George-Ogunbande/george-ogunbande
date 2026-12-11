"use server";
import { createAdminClient } from "@/lib/supabase/admin";

// Records a finished scorecard (no name or email) so Admin > Sign-ups can show how visitors score.
// answers: 0, 1 or 2 per statement; areas: score per course area, in course order.
export async function recordScorecard(answers: number[], areas: number[], band: string) {
  const ok = (a: unknown, max: number) => Array.isArray(a) && a.length <= 50 && a.every((n) => Number.isInteger(n) && n >= 0 && n <= max);
  if (!ok(answers, 2) || !ok(areas, 100) || !["strong", "solid", "weak"].includes(band)) return;
  const score = answers.reduce((n, a) => n + a, 0);
  await createAdminClient()
    .from("scorecard_results")
    .insert({ answers: { answers, areas }, score, band })
    .then(() => undefined, () => undefined);
}
