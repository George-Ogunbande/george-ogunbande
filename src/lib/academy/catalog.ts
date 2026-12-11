// Autopilot Academy: the free courses at /courses. Content lives here (not in the database) so it ships with the
// code and needs no admin screens; progress and purchases are stored by course slug and lesson number.
//
// HOW TO ADD A COURSE'S CONTENT
// - A course goes live on the site as soon as it has lessons. With `lessons: []` it shows as "Coming soon" with a
//   "Notify me" form. Set `soon: true` to keep a course closed even when it has lessons.
// - Videos: paste a YouTube, Vimeo or .mp4 link into `video`. Without one, the page shows "Video coming soon".
// - Workbooks: paste a link (an R2 file or a Google Doc) into `workbook.url`. Pro learners see the link; without one
//   they're told it's on its way.

export type Lesson = {
  title: string;
  summary: string;
  minutes: number;
  video?: string;
  // Optional written notes shown under the video, one paragraph per item.
  notes?: string[];
  task?: { text: string; quote?: string; check: string };
  workbook: { title: string; url?: string };
  // A small interactive tool shown under the task.
  tool?: "cold-lead";
};

export type Course = {
  slug: string;
  no: number;
  title: string;
  tagline: string;
  badge?: string;
  hours: number;
  lessonCount: number;
  soon?: boolean;
  introVideo?: string;
  outcomes?: { title: string; text: string }[];
  forWho?: string[];
  proItems?: string[];
  lessons: Lesson[];
};

export const PROGRAM = { no: 1, title: "Get Customers" };

// Prices in CAD cents. Stripe charges these amounts directly, so there are no price ids to set up.
export const PRICES = {
  pro: 6700,
  allAccessMonth: 2900,
  allAccessYear: 29000,
  program: 19700,
  currency: "cad",
} as const;

// Site-wide academy videos (handoff: "Course Intro Video Scripts" doc). Empty hides the video.
export const ACADEMY_VIDEOS = {
  // Video 1, on the sign-up and log-in pages.
  welcome: "",
  // Video 2, on the course library and course pages.
  whyLearn: "",
};

export const ACADEMY_COURSES: Course[] = [
  {
    slug: "nobody-gets-what-i-do",
    no: 1,
    title: "Nobody Gets What I Do",
    tagline: "Say what you do in one sentence, so the right people get it in five seconds.",
    badge: "Start here",
    hours: 2,
    lessonCount: 5,
    lessons: [],
  },
  {
    slug: "maybe-later",
    no: 2,
    title: "They Said “Maybe Later”",
    tagline: "Follow up and close the leads already sitting in your inbox, without feeling pushy.",
    badge: "Fastest money",
    hours: 3,
    lessonCount: 5,
    outcomes: [
      { title: "Message cold leads today", text: "Lesson 1 has you add up what’s sitting in your inbox and send one simple message." },
      { title: "Know what to say on the call", text: "A 15-minute conversation that ends with a clear, honest ask." },
      { title: "Never let a lead go quiet", text: "A 4-message follow-up you set up once and reuse." },
    ],
    forWho: ["You quote, DM or consult, and people say “I’ll think about it”", "You hate feeling salesy", "You’d rather close the leads you have than chase new ones"],
    proItems: ["The workbook and follow-up templates", "Feedback from George on your sales script", "Keep it forever"],
    lessons: [
      {
        title: "The money in your inbox",
        summary: "Count your cold leads and message them today.",
        minutes: 30,
        task: {
          text: "List everyone from the last 60 days who asked, got a price and didn’t book. Multiply by your average sale. Then send each one:",
          quote: "Still looking, or did you get it sorted?",
          check: "I sent my first message",
        },
        tool: "cold-lead",
        workbook: { title: "Lesson 1 workbook: cold-lead tracker + 3 message templates" },
      },
      { title: "Why people stall", summary: "The four reasons behind “let me think about it.”", minutes: 30, workbook: { title: "Lesson 2 workbook and templates" } },
      { title: "The 15-minute sales conversation", summary: "Five parts, one honest ask.", minutes: 40, workbook: { title: "Lesson 3 workbook: the sales conversation script" } },
      { title: "The 4-message follow-up", summary: "A new reason to reply each time.", minutes: 40, workbook: { title: "Lesson 4 workbook: the 4 follow-up messages" } },
      { title: "When they say “too expensive”", summary: "Five moves better than a discount.", minutes: 35, workbook: { title: "Lesson 5 workbook and templates" } },
    ],
  },
  {
    slug: "google-chatgpt",
    no: 3,
    title: "Google and ChatGPT Don’t Know I Exist",
    tagline: "Get found, trusted and booked on Google and in AI answers.",
    badge: "Get found",
    hours: 3,
    lessonCount: 5,
    lessons: [],
  },
  {
    slug: "i-post-every-day",
    no: 4,
    title: "I Post Every Day and No One Sees It",
    tagline: "Fewer posts that start conversations and bookings.",
    hours: 3,
    lessonCount: 5,
    soon: true,
    lessons: [],
  },
  {
    slug: "nobody-knows-i-exist",
    no: 5,
    title: "Nobody Knows I Exist",
    tagline: "The 100-touch outreach plan for your first or next 10 clients.",
    hours: 3,
    lessonCount: 5,
    soon: true,
    lessons: [],
  },
];

export const isLive = (c: Course) => !c.soon && c.lessons.length > 0;
export const liveCourses = () => ACADEMY_COURSES.filter(isLive);
export const getCourse = (slug: string) => ACADEMY_COURSES.find((c) => c.slug === slug) ?? null;
// The $197 program opens once every course in Program 1 is live.
export const programOpen = () => ACADEMY_COURSES.every(isLive);
export const lessonPath = (slug: string, n: number) => `/courses/${slug}/lesson-${n}`;
export const money = (cents: number) => `$${(cents / 100).toLocaleString("en-CA", { maximumFractionDigits: cents % 100 ? 2 : 0 })}`;

// Plain-text title for metadata and emails (the catalogue uses curly quotes, which are fine there too).
export const courseTitle = (c: Course) => c.title;
