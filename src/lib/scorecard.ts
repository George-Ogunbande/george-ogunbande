// Client Engine Scorecard scoring (developer handoff v1, section 4). Questions 1-4 score Get clients, 5-8 Follow up
// and 9-12 Keep clients; each answer is worth its position (0, 1 or 2 points), so each system scores 0 to 8.

export const SYSTEM_KEYS = ["get_clients", "follow_up", "keep_clients"] as const;
export type SystemKey = (typeof SYSTEM_KEYS)[number];
export type Weakest = SystemKey | "ahead";
export const WEAKEST_VALUES: readonly Weakest[] = [...SYSTEM_KEYS, "ahead"];
export const QUESTION_COUNT = 12;

export type ScoreResult = { get: number; follow: number; keep: number; total: number; weakest: Weakest };

export const isAnswers = (a: unknown): a is number[] =>
  Array.isArray(a) && a.length === QUESTION_COUNT && a.every((n) => n === 0 || n === 1 || n === 2);

export function scoreAnswers(answers: number[]): ScoreResult {
  const sum = (from: number) => answers.slice(from, from + 4).reduce((n, a) => n + a, 0);
  const get = sum(0);
  const follow = sum(4);
  const keep = sum(8);
  const scores: Record<SystemKey, number> = { get_clients: get, follow_up: follow, keep_clients: keep };
  // Weakest = lowest score among systems below 7. Tie-break order: Keep clients, then Follow up, then Get clients.
  let weakest: SystemKey | null = null;
  for (const s of ["keep_clients", "follow_up", "get_clients"] as const) {
    if (scores[s] < 7 && (weakest === null || scores[s] < scores[weakest])) weakest = s;
  }
  return { get, follow, keep, total: get + follow + keep, weakest: weakest ?? "ahead" };
}

// 0-3 Leaking, 4-6 Patchy, 7-8 Solid.
export const systemLabel = (n: number) => (n <= 3 ? "Leaking" : n <= 6 ? "Patchy" : "Solid");
