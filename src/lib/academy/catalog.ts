// Autopilot Academy: shared types and small helpers, safe for the browser. The content itself (courses, lessons,
// prices, videos) lives in the database and is edited in Admin > Courses; the server loads it with getAcademy()
// in lib/academy/content.ts.

export type Lesson = {
  id: string;
  title: string;
  summary: string;
  minutes: number;
  video?: string | null;
  // Optional written notes shown under the video, one paragraph per item.
  notes?: string[];
  task?: { text: string; quote?: string | null; check: string } | null;
  workbook: { title: string; url?: string | null };
  // A small interactive tool shown under the task.
  tool?: "cold-lead" | "one-liner" | null;
};

export type Course = {
  slug: string;
  no: number;
  title: string;
  tagline: string;
  badge?: string | null;
  hours: number;
  lessonCount: number;
  soon?: boolean;
  introVideo?: string | null;
  outcomes?: { title: string; text: string }[];
  forWho?: string[];
  proItems?: string[];
  lessons: Lesson[];
};

// Prices in CAD cents. Stripe charges these amounts directly, so there are no price ids to set up.
export type Prices = { pro: number; allAccessMonth: number; allAccessYear: number; program: number; currency: "cad" };

export type Academy = {
  courses: Course[];
  prices: Prices;
  videos: { welcome: string | null; whyLearn: string | null };
  program: { no: number; title: string };
};

// A course is open once it has lessons and isn't switched to "Coming soon".
export const isLive = (c: Course) => !c.soon && c.lessons.length > 0;
// The program (and its certificate) opens once every course is live.
export const programOpen = (courses: Course[]) => courses.length > 0 && courses.every(isLive);
export const lessonPath = (slug: string, n: number) => `/courses/${slug}/lesson-${n}`;
export const money = (cents: number) => `$${(cents / 100).toLocaleString("en-CA", { minimumFractionDigits: cents % 100 ? 2 : 0, maximumFractionDigits: 2 })}`;
