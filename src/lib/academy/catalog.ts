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
  tool?: "cold-lead" | "one-liner";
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
    // DRAFT lessons written from the course title and tagline, for George to review and replace with his own.
    outcomes: [
      { title: "See what people really think you do", text: "Lesson 1 has you ask three people and write down their exact words." },
      { title: "Say it in one sentence", text: "A simple formula that turns what you do into words customers repeat." },
      { title: "Put it where people look", text: "Your bio, Google profile and website say the same clear thing by the end of the week." },
    ],
    forWho: ["People ask “so what do you actually do?”", "Your bio lists everything you offer and still says nothing", "The wrong people enquire and the right ones scroll past"],
    proItems: ["The one-sentence workbook and bio templates", "Feedback from George on your one sentence", "Keep it forever"],
    lessons: [
      {
        title: "The five-second test",
        summary: "Find out what people think you do, in their words.",
        minutes: 20,
        task: { text: "Message three customers or friends and ask one question:", quote: "In one sentence, what would you say I do?", check: "I asked three people and wrote down their answers" },
        workbook: { title: "Lesson 1 workbook: the five-second test sheet" },
      },
      {
        title: "Who you’re really for",
        summary: "Pick the one customer you want more of.",
        minutes: 25,
        task: { text: "Write three lines about your best customer: who they are, the problem they had, and what they said just before they booked.", check: "I wrote my best-customer profile" },
        workbook: { title: "Lesson 2 workbook: best-customer profile" },
      },
      {
        title: "The problem they’d pay to fix",
        summary: "Use their words, not yours.",
        minutes: 25,
        task: { text: "Go through your DMs, reviews and messages. Copy five phrases customers used to describe their problem, word for word.", check: "I found five customer phrases" },
        workbook: { title: "Lesson 3 workbook: customer language finder" },
      },
      {
        title: "Your one sentence",
        summary: "I help [who] get [result] without [pain].",
        minutes: 25,
        task: { text: "Write three versions of your sentence with the builder below. Read each one out loud and keep the one that sounds like you talking.", check: "I picked my one sentence" },
        tool: "one-liner",
        workbook: { title: "Lesson 4 workbook: 20 one-sentence examples" },
      },
      {
        title: "Put it everywhere",
        summary: "Bio, Google profile, voicemail and website, all saying the same thing.",
        minutes: 25,
        task: { text: "Paste your sentence into your Instagram bio and your Google Business Profile description today. Then use it the next time someone asks what you do.", check: "I updated my bio and Google profile" },
        workbook: { title: "Lesson 5 workbook: bio and profile templates" },
      },
    ],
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
      // Lessons 2 to 5 tasks are DRAFTS (the handoff only gave lesson 1's task), for George to review.
      {
        title: "Why people stall",
        summary: "The four reasons behind “let me think about it.”",
        minutes: 30,
        task: { text: "Take five of your cold leads and write next to each one why you think they stalled: money, timing, trust, or they weren’t sure what they’d get.", check: "I tagged five leads with a reason" },
        workbook: { title: "Lesson 2 workbook: the four stall reasons and what to say to each" },
      },
      {
        title: "The 15-minute sales conversation",
        summary: "Five parts, one honest ask.",
        minutes: 40,
        task: { text: "Write your five parts: a friendly opener, three questions about their situation, a short recap in their words, your offer, and one clear ask. Say it out loud once.", check: "I wrote and practised my script" },
        workbook: { title: "Lesson 3 workbook: the sales conversation script" },
      },
      {
        title: "The 4-message follow-up",
        summary: "A new reason to reply each time.",
        minutes: 40,
        task: { text: "Write four short follow-ups for day 1, day 3, day 7 and day 14. Give each one a new reason to reply: a question, a tip, a result, and a simple yes-or-no.", check: "I wrote my four messages" },
        workbook: { title: "Lesson 4 workbook: the 4 follow-up messages" },
      },
      {
        title: "When they say “too expensive”",
        summary: "Five moves better than a discount.",
        minutes: 35,
        task: { text: "Pick two moves (a smaller first step, a payment plan, the cost of waiting, taking out an extra, or a guarantee) and write the reply you’ll send next time.", check: "I wrote my price reply" },
        workbook: { title: "Lesson 5 workbook: price objection replies" },
      },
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
    // DRAFT lessons written from the course title and tagline, for George to review and replace with his own.
    outcomes: [
      { title: "See what customers see", text: "Lesson 1 has you search for yourself on Google and ChatGPT and save what comes up." },
      { title: "Fix the free listing that books", text: "A complete Google Business Profile with the right categories, services and photos." },
      { title: "Become the answer", text: "Reviews and plain answers that Google and AI tools pick up and repeat." },
    ],
    forWho: ["You don’t show up when people search for what you do nearby", "Competitors with worse work get the calls", "You’ve never set up, or never finished, your Google profile"],
    proItems: ["The workbook, checklists and review-request templates", "Feedback from George on your Google profile", "Keep it forever"],
    lessons: [
      {
        title: "Search yourself like a customer",
        summary: "See what Google and ChatGPT say about you today.",
        minutes: 30,
        task: { text: "Search Google for your service plus your area, then ask ChatGPT:", quote: "Who is the best [your service] in [your city]?", check: "I saved screenshots of both" },
        workbook: { title: "Lesson 1 workbook: visibility scorecard" },
      },
      {
        title: "Fix your Google Business Profile",
        summary: "The free listing that books more than your website.",
        minutes: 40,
        task: { text: "Fill in every field of your Google Business Profile: main and extra categories, every service with a price, your hours, and at least ten real photos.", check: "My profile is 100% complete" },
        workbook: { title: "Lesson 2 workbook: Google profile checklist" },
      },
      {
        title: "Reviews that bring the next customer",
        summary: "A simple ask that gets reviews every week.",
        minutes: 35,
        task: { text: "Send your direct review link to your last ten happy customers with a short, personal message. Reply to every review you get.", check: "I asked ten customers for a review" },
        workbook: { title: "Lesson 3 workbook: review request messages" },
      },
      {
        title: "Be the answer AI gives",
        summary: "What AI tools read, and how to show up in it.",
        minutes: 40,
        task: { text: "Write down the five questions customers ask you most, with a clear two or three sentence answer to each. Put them on your website and your Google profile.", check: "I published my five answers" },
        workbook: { title: "Lesson 4 workbook: FAQ builder" },
      },
      {
        title: "Your name everywhere it counts",
        summary: "The same name, address and phone on every listing.",
        minutes: 35,
        task: { text: "Check your business on Google, Apple Maps, Bing, Facebook and Yelp. Make your name, address, phone and hours match exactly on all five.", check: "All five listings match" },
        workbook: { title: "Lesson 5 workbook: listings checklist" },
      },
    ],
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
