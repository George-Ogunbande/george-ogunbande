// Shared copy for George's public pages: the home page and the consulting, speaking and books pages all read from here,
// so a change to a talk, a service or an answer shows up everywhere at once.

export const EMAIL = "info@georgeogunbande.com";
export const AMAZON = "https://www.amazon.ca/SMALL-MONEY-BIG-BRAND-ENTERPRENEURS/dp/B0CSDXJ499";
export const TALES_PREORDER = "https://buy.stripe.com/5kQbJ00TT2U7bneabja7C00";
export const mail = (subject: string) => `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}`;

export const FRAMEWORKS = [
  {
    name: "Think. Solve. Act.",
    title: "Turn a problem into a clear decision",
    text: "Most problems stall because they never become a decision. Name the real problem, weigh your options and commit to one practical next step you can take this week.",
  },
  {
    name: "DIG",
    title: "Know your customer before you build",
    text: "Before you spend money on a product, understand who it is for and the problem they actually have. Listen first, then build what they will pay for.",
  },
  {
    name: "W.I.R.E.",
    title: "Set up systems that do the heavy lifting",
    text: "Decide which work your tools and automation should carry and where human judgment still matters, so the business runs without you doing everything.",
  },
  {
    name: "F.L.O.O.R.",
    title: "Build a team that knows its role",
    text: "Make roles, ownership and ways of working clear, so people know what is theirs, who to go to and how the team moves together.",
  },
  {
    name: "S.H.O.W.",
    title: "Make your brand impossible to miss",
    text: "Show up with a clear, consistent presence, so customers recognise you, remember you and know what you stand for, even on a small budget.",
  },
  {
    name: "K.E.E.P.",
    title: "Keep what you have worked to earn",
    text: "Turn good work into habits: keep customers coming back, hold your standards as you grow and build value that lasts.",
  },
];

export const TALKS = [
  ["Building a Bigger Business on a Smaller Budget", "For founders, small business owners, and business associations.", "Explore how to test demand, choose priorities, and build a recognizable brand with limited resources."],
  ["From Ideas to Execution", "For entrepreneurs, leadership teams, and project owners.", "Work through a clear problem, a small test, and a next step with an owner and decision point."],
  ["People, AI, and the Future of Work", "For HR professionals, managers, and teams considering new tools.", "Examine which work can be delegated to technology, where judgment matters, and how to bring people into the change."],
  ["Leadership, Organizational Growth, and Change", "For people leaders and growing organizations.", "Consider role clarity, expectations, and the conversations that help a team work through change."],
];

export const CONSULTING = [
  {
    tag: "Direction",
    title: "Set a clear direction",
    text: "Business positioning and growth priorities. Get clear on the problem, your audience, and the next useful move.",
    points: ["Positioning and offer review", "Growth priorities for the next 90 days", "A clear decision on what to stop"],
  },
  {
    tag: "People",
    title: "Get the best from your team",
    text: "People strategy and performance management. Connect expectations, conversations, and the work that matters.",
    points: ["Role clarity and expectations", "Performance conversations that land", "Hiring for the stage you are in"],
  },
  {
    tag: "Systems",
    title: "Build structure that scales",
    text: "HR systems and organizational effectiveness. Bring structure to how your team works and your business grows.",
    points: ["HR policies and processes", "Onboarding and reviews that run themselves", "Simple tools your team will use"],
  },
];

export const FAQ = [
  ["Which book should I start with?", "Start with Small Money Big Brand for six practical frameworks on building a business and brand on a tight budget. Tales Told by an Idiot explores sixteen business mistakes."],
  ["Do I need a business already to read Small Money Big Brand?", "No. It is written for people at the idea stage and for established owners who want more structure. The frameworks cover decisions, customers, systems, teams, visibility, and retention."],
  ["Where can I buy the books?", "In the bookshop on this site, as an e-book or a printed copy. Small Money Big Brand is also on Amazon.ca, and Tales Told by an Idiot preorders open through Stripe. Signed or bulk-copy requests go directly to George by email."],
  ["Can I read a sample first?", `Yes. Enter your email to get the free Small Money Big Brand chapter and growth checklist. First name and email updates are optional. You can also request the Tales Told by an Idiot sampler by emailing ${EMAIL}.`],
  ["What can I book George for?", "Keynotes, panel conversations, practical workshops, and business or HR consulting. Topics include building on a small budget, moving from ideas to execution, and people, AI, and the future of work."],
  ["Can a session be tailored to my team?", "Yes. Share who will be in the room, the challenge you want to address, and what a useful outcome would look like. George can then discuss the scope and format with you."],
  ["How do I enquire about availability and fees?", "Send an enquiry with your event date, location, audience, and goals. George confirms availability, scope, and fees directly; an enquiry does not reserve a date."],
  ["What happens when I sign up for updates?", `Your email address and consent are saved for George’s email updates. Requesting the chapter does not subscribe you unless you choose email updates. To unsubscribe or request deletion, email ${EMAIL}.`],
];


// Social profiles. Kept here (not in PublicFrame, a client file) so server pages can use them too.
export const LINKEDIN = "https://www.linkedin.com/in/george-ogunbande-ahrp-66b03525/";
export const INSTAGRAM = "https://www.instagram.com/georgerocker/";
