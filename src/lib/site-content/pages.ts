import { items, list, long, rich, sec, sub, text, type PageDef } from "./fields";

// Every editable page in Admin > Website pages. The defaults are the wording the site launched with; whatever is
// saved in Admin replaces them field by field. To add a field: add it here, then read it on the page with
// c.t("key") (text), c.l("key") (list) or c.i("key") (cards).

const SEO = (title: string, description: string) =>
  sec("Search engines", text("metaTitle", "Page title (browser tab and Google)", title), long("metaDescription", "Description (Google and link previews)", description));

const faqItem = [sub("q", "Question"), sub("a", "Answer", "long")];
const step = [sub("title", "Title"), sub("text", "Text", "long")];
const card = [sub("title", "Title"), sub("text", "Text", "long")];

const FAQ_ALL = [
  { q: "Which book should I start with?", a: "Start with Small Money Big Brand for six practical frameworks on building a business and brand on a tight budget. Tales Told by an Idiot explores sixteen business mistakes." },
  { q: "Do I need a business already to read Small Money Big Brand?", a: "No. It is written for people at the idea stage and for established owners who want more structure. The frameworks cover decisions, customers, systems, teams, visibility, and retention." },
  { q: "Where can I buy the books?", a: "In the bookshop on this site, as an e-book, a paperback or a signed paperback. Small Money Big Brand is also on Amazon.ca. Tales Told by an Idiot is coming soon; join the waitlist on the Books page. For bulk copies, email George." },
  { q: "Can I read a sample first?", a: "Yes. Enter your email to get the free Small Money Big Brand chapter and growth checklist. First name and email updates are optional. You can also request the Tales Told by an Idiot sampler by emailing info@georgeogunbande.com." },
  { q: "What can I book George for?", a: "Keynotes, panel conversations, practical workshops, and business or HR consulting. Topics include building on a small budget, moving from ideas to execution, and people, AI, and the future of work." },
  { q: "Can a session be tailored to my team?", a: "Yes. Share who will be in the room, the challenge you want to address, and what a useful outcome would look like. George can then discuss the scope and format with you." },
  { q: "How do I enquire about availability and fees?", a: "Send an enquiry with your event date, location, audience, and goals. George confirms availability, scope, and fees directly; an enquiry does not reserve a date." },
  { q: "What happens when I sign up for updates?", a: "Your email address and consent are saved for George’s email updates. Requesting the chapter does not subscribe you unless you choose email updates. To unsubscribe or request deletion, email info@georgeogunbande.com." },
];

export const PAGES = {
  shared: {
    label: "Shared sections",
    path: "/",
    note: "Pieces that appear on several pages: the six frameworks, the talks, the consulting services, the question box, the closing card and the site footer.",
    sections: [
      sec(
        "Six frameworks (home page and Books)",
        items("frameworks", "Frameworks", [sub("name", "Name"), sub("title", "Title"), sub("text", "Text", "long")], [
          { name: "Think. Solve. Act.", title: "Turn a problem into a clear decision", text: "Most problems stall because they never become a decision. Name the real problem, weigh your options and commit to one practical next step you can take this week." },
          { name: "DIG", title: "Know your customer before you build", text: "Before you spend money on a product, understand who it is for and the problem they actually have. Listen first, then build what they will pay for." },
          { name: "W.I.R.E.", title: "Set up systems that do the heavy lifting", text: "Decide which work your tools and automation should carry and where human judgment still matters, so the business runs without you doing everything." },
          { name: "F.L.O.O.R.", title: "Build a team that knows its role", text: "Make roles, ownership and ways of working clear, so people know what is theirs, who to go to and how the team moves together." },
          { name: "S.H.O.W.", title: "Make your brand impossible to miss", text: "Show up with a clear, consistent presence, so customers recognise you, remember you and know what you stand for, even on a small budget." },
          { name: "K.E.E.P.", title: "Keep what you have worked to earn", text: "Turn good work into habits: keep customers coming back, hold your standards as you grow and build value that lasts." },
        ]),
      ),
      sec(
        "Talks (home page and Speaking)",
        items("talks", "Talks", [sub("title", "Title"), sub("who", "Who it is for"), sub("text", "What it covers", "long")], [
          { title: "Building a Bigger Business on a Smaller Budget", who: "For founders, small business owners, and business associations.", text: "Explore how to test demand, choose priorities, and build a recognizable brand with limited resources." },
          { title: "From Ideas to Execution", who: "For entrepreneurs, leadership teams, and project owners.", text: "Work through a clear problem, a small test, and a next step with an owner and decision point." },
          { title: "People, AI, and the Future of Work", who: "For HR professionals, managers, and teams considering new tools.", text: "Examine which work can be delegated to technology, where judgment matters, and how to bring people into the change." },
          { title: "Leadership, Organizational Growth, and Change", who: "For people leaders and growing organizations.", text: "Consider role clarity, expectations, and the conversations that help a team work through change." },
        ]),
      ),
      sec(
        "Consulting services (home page and Consulting)",
        items("services", "Services", [sub("tag", "Label"), sub("title", "Title"), sub("text", "Text", "long"), sub("points", "Bullet points (one per line)", "lines")], [
          { tag: "Direction", title: "Set a clear direction", text: "Business positioning and growth priorities. Get clear on the problem, your audience, and the next useful move.", points: "Positioning and offer review\nGrowth priorities for the next 90 days\nA clear decision on what to stop" },
          { tag: "People", title: "Get the best from your team", text: "People strategy and performance management. Connect expectations, conversations, and the work that matters.", points: "Role clarity and expectations\nPerformance conversations that land\nHiring for the stage you are in" },
          { tag: "Systems", title: "Build structure that scales", text: "HR systems and organizational effectiveness. Bring structure to how your team works and your business grows.", points: "HR policies and processes\nOnboarding and reviews that run themselves\nSimple tools your team will use" },
        ]),
      ),
      sec(
        "Question box (beside every FAQ)",
        text("faqEyebrow", "Small heading", "Before we begin"),
        rich("faqTitle", "Heading", "A few good\n*questions.*"),
        text("faqHelpTitle", "Help box title", "Still have a question?"),
        long("faqHelpText", "Help box text", "Send George a note and you will hear back directly."),
        text("faqHelpButton", "Email button", "Email George"),
        text("faqHelpLink", "Booking link", "Book a session"),
      ),
      sec(
        "Closing card (end of most pages)",
        text("ctaEyebrow", "Small heading", "Let’s build something that matters"),
        rich("ctaTitle", "Heading", "Your next chapter\nstarts with a conversation."),
        long("ctaText", "Text", "A talk for your team, help with your people and systems, or a sharper plan for your brand. It starts with one call."),
        text("ctaButton", "Main button", "Start a conversation"),
        text("ctaButton2", "Email button", "Email George"),
      ),
      sec(
        "Site footer",
        long("footerTagline", "Tagline", "Better thinking. Stronger businesses. Ideas put into practice, through books, talks and hands-on consulting."),
        rich("footerChip1", "Badge 1", "Author of *Small Money Big Brand*"),
        text("footerChip2", "Badge 2", "Builds client systems for owner-run businesses"),
        text("footerChip3", "Badge 3", "Edmonton, Alberta, Canada"),
      ),
    ],
  },

  home: {
    label: "Home",
    path: "/",
    sections: [
      SEO("George Ogunbande | Author, Speaker & Business Strategist", "Author, speaker and business strategist. Books, talks and consulting that help owner-run businesses fill their calendar and keep clients coming back."),
      sec(
        "Hero",
        rich("heroTitle", "Heading", "Fill your calendar.\n*Keep clients coming back.*"),
        long("heroLead", "Intro", "I help owner-run service businesses get more clients and keep them, with simple systems and AI that work even when you're not. Through books, talks and hands-on help."),
        text("heroCta1", "Gold button (to the free workshop)", "Save my free workshop seat"),
        text("heroCta2", "Second button (to Books)", "Explore my books"),
      ),
      sec(
        "My story",
        text("storyTitle", "Heading", "My Story"),
        list("storyParas", "Paragraphs (one per line)", [
          "I’m George Ogunbande: author, HR professional and builder of client systems for small businesses. I write and speak about the decisions behind a business: what to build, how to work, and who to bring along.",
          "Building a business asks you to wear many hats. I start with the real problem, bring people along, and make the next step practical.",
        ]),
        text("stat1Label", "Dark card label", "Books"),
        text("stat1Count", "Dark card number", "2"),
        rich("stat1Text", "Dark card text", "*Small Money Big Brand* and *Tales Told by an Idiot*"),
        text("stat2Label", "Light card label", "Frameworks"),
        text("stat2Count", "Light card number", "6"),
        rich("stat2Text", "Light card text", "Practical tools inside Small Money Big Brand, from first idea to a team that lasts"),
      ),
      sec(
        "Books",
        items(
          "books",
          "Book tabs",
          [sub("tab", "Tab name"), sub("eyebrow", "Small heading"), sub("title", "Title"), sub("lead", "Lead", "long"), sub("body", "Text", "long"), sub("cover", "Photo (image path or link)"), sub("coverAlt", "Photo description"), sub("primaryLabel", "Main button"), sub("primaryHref", "Main button link"), sub("link1Label", "Link 1"), sub("link1Href", "Link 1 address"), sub("link2Label", "Link 2"), sub("link2Href", "Link 2 address")],
          [
            { tab: "Small Money Big Brand", eyebrow: "The books", title: "Small Money Big Brand", lead: "Build a powerful brand, win loyal customers, and create lasting impact, even on a tight budget.", body: "For aspiring founders and small business owners. Six chapters connect how you think, understand customers, build systems, organize a team, show up, and keep the customers you earn.", cover: "/author/smbb-hand.webp", coverAlt: "A hand holding a copy of Small Money Big Brand", primaryLabel: "Buy the book", primaryHref: "/books/small-money-big-brand", link1Label: "Buy on Amazon.ca", link1Href: "https://www.amazon.ca/SMALL-MONEY-BIG-BRAND-ENTERPRENEURS/dp/B0CSDXJ499", link2Label: "Read the free chapter", link2Href: "#free-chapter" },
            { tab: "Tales Told by an Idiot", eyebrow: "Stories · Mistakes · Lessons", title: "Tales Told by an Idiot", lead: "Sixteen business mistakes and the lessons they leave behind.", body: "Coming soon. Join the waitlist and you'll be first to know when copies are ready.", cover: "/author/tales-hand.webp", coverAlt: "A hand pulling Tales Told by an Idiot from a bookshelf", primaryLabel: "Join the waitlist", primaryHref: "/books#tales", link1Label: "Enquire about a direct order", link1Href: "mailto:info@georgeogunbande.com?subject=Direct%20order%3A%20Tales%20Told%20by%20an%20Idiot", link2Label: "", link2Href: "" },
          ],
        ),
        text("fwEyebrow", "Frameworks small heading", "Inside Small Money Big Brand"),
        rich("fwTitle", "Frameworks heading", "Six frameworks.\nOne business to build."),
        long("fwText", "Frameworks intro", "From the first idea to a team that lasts, each framework turns a big question into a practical next step."),
      ),
      sec(
        "About George",
        text("meetKicker", "Small line above the name", "Author & founder"),
        text("meetFirst", "First name", "George"),
        text("meetLast", "Last name", "Ogunbande"),
        long("meetBody", "Text (blank line between paragraphs)", "I’m an author, founder, and HR professional. My work sits where people, strategy, and business growth meet.\n\nBuilding a business asks you to wear many hats. My experience in human resources, entrepreneurship, and board governance shapes how I think about the work: start with the real problem, bring people along, and make the next step practical.\n\nI build simple client systems and AI tools for owner-run businesses, and I’m the author of *Small Money Big Brand* and *Tales Told by an Idiot*. Through my books, speaking, and consulting, I explore what it takes to turn ambition into something that works."),
        text("meetButton", "Button", "Read more"),
      ),
      sec(
        "Consulting",
        text("csEyebrow", "Small heading", "01 / Business & HR consulting"),
        rich("csTitle", "Heading", "Better business.\n*Built around people.*"),
        long("csAside", "Text (blank line between paragraphs)", "Practical support at the intersection of people and business: the strategy, systems, and conversations that help your organization move forward.\n\nFor business owners and people leaders facing unclear priorities, growing teams, or HR processes that need more structure."),
        text("csButton", "Button", "Discuss your business"),
        text("bookEyebrow", "Booking box small heading", "02 / Book a call"),
        text("bookTitle", "Booking box heading", "Pick a time that suits you"),
        long("bookText", "Booking box text", "Choose a session, see the open times in your own time zone and get a confirmation straight away."),
      ),
      sec(
        "Speaking",
        text("spEyebrow", "Small heading", "02 / Speaking & workshops"),
        rich("spTitle", "Heading", "Give the room\n*something to act on.*"),
        long("spAside", "Text", "For founders, teams, and organizations ready to turn a conversation into a practical next step."),
      ),
      sec(
        "Free chapter",
        list("chTags", "Tags under the cover", ["Chapter one", "Growth checklist", "Free"]),
        text("chEyebrow", "Small heading", "Notes for your next move"),
        rich("chTitle", "Heading", "Keep good ideas\n*close at hand.*"),
        rich("chLead", "Intro", "Start *Small Money Big Brand* today. Leave your email and the first chapter is yours, with a checklist to put it to work."),
        items("chItems", "What they get", card, [
          { title: "Chapter one", text: "The opening chapter of the book, free to read today." },
          { title: "The growth checklist", text: "A short list to help you put the chapter to work in your business." },
        ]),
      ),
      sec(
        "Ideas",
        text("insEyebrow", "Small heading", "Ideas to put to work"),
        rich("insTitle", "Heading", "A little clarity.\n*A better next step.*"),
        long("insAside", "Text", "Short, practical prompts for how you build, lead, and execute."),
        text("insButton", "Button", "Get the free chapter"),
        items("ideas", "Idea cards (3)", [sub("tag", "Label"), sub("title", "Title"), sub("text", "Text", "long"), sub("art", "Words on the picture", "rich")], [
          { tag: "Business strategy", title: "Before you spend, get clear.", text: "Three questions to ask before your next business investment.", art: "Think.\n*Solve.*\nAct." },
          { tag: "People & culture", title: "Make expectations a conversation.", text: "A simple starting point for a more useful performance check-in.", art: "People make\nthe difference." },
          { tag: "Technology & execution", title: "Give the tool a job.", text: "Start your next automation with the task, not the software.", art: "Make room\nfor better work." },
        ]),
      ),
      sec("Questions", long("faqIntro", "Intro", "Answers about the books, booking George and staying in touch."), items("faq", "Questions and answers", faqItem, FAQ_ALL)),
    ],
  },

  about: {
    label: "About",
    path: "/about",
    sections: [
      SEO("About George Ogunbande | Author, Speaker, Client Systems", "Author, HR professional and business strategist. George helps founders and small business owners turn big ideas into clear decisions and practical next steps."),
      sec(
        "Hero",
        text("heroEyebrow", "Small heading", "About George"),
        rich("heroTitle", "Heading", "A better way to\nbuild a *business.*"),
        long("heroLead", "Intro", "I’m George Ogunbande: author, HR professional and builder of client systems for small businesses. I help founders and small business owners turn big ideas into clear decisions and practical next steps."),
        text("heroCta1", "Gold button", "Work with George"),
        text("heroCta2", "Second button", "Read the books"),
      ),
      sec(
        "My story",
        text("storyEyebrow", "Small heading", "My story"),
        rich("storyTitle", "Heading", "Building a business asks you\nto wear *many hats.*"),
        long("storyBody", "Text (blank line between paragraphs)", "My work sits where people, strategy and business growth meet. Experience in human resources, entrepreneurship and board governance shapes how I think about it: start with the real problem, bring people along, and make the next step practical.\n\nThrough my books, speaking and consulting, I explore what it takes to turn ambition into something that works, even on a tight budget."),
        long("storyQuote", "Quote", "Think. Solve. Act. Good ideas only count once they become the next step."),
      ),
      sec(
        "Mission and vision",
        text("missionEyebrow", "Mission small heading", "Mission"),
        rich("missionTitle", "Mission heading", "Make better business *possible.*"),
        long("missionText", "Mission text", "To give founders, small business owners and people leaders the clarity, frameworks and practical support they need to build something that lasts."),
        text("visionEyebrow", "Vision small heading", "Vision"),
        rich("visionTitle", "Vision heading", "Small budgets. *Big brands.*"),
        long("visionText", "Vision text", "A world where a good idea is not held back by a small budget, and where growing businesses build teams that move with them."),
      ),
      sec(
        "Values",
        text("valuesEyebrow", "Small heading", "What I stand for"),
        rich("valuesTitle", "Heading", "Four ideas behind\n*everything I do.*"),
        long("valuesAside", "Text", "The same principles run through the books, the talks and every consulting conversation."),
        items("values", "Values (4)", card, [
          { title: "Start with the real problem", text: "Before any plan, get honest about what is actually in the way." },
          { title: "Bring people along", text: "A business moves at the speed of the people inside it. Strategy has to work for them too." },
          { title: "Make the next step practical", text: "Big ideas matter less than the move you can make on Monday morning." },
          { title: "Build to last", text: "Small budgets can still build brands, teams and systems that outlive the first push." },
        ]),
      ),
      sec(
        "The work",
        text("workEyebrow", "Small heading", "The work"),
        rich("workTitle", "Heading", "Many hats.\n*One purpose.*"),
        long("workAside", "Text", "Each role feeds the others: the company tests the ideas, the books share them, and the talks and consulting put them to work."),
        items("work", "Cards (4)", [sub("title", "Title"), sub("text", "Text", "long"), sub("cta", "Link text"), sub("href", "Link address")], [
          { title: "Author", text: "Small Money Big Brand and Tales Told by an Idiot: practical frameworks and honest lessons for building a business.", href: "/books", cta: "See the books" },
          { title: "Founder & builder", text: "Building client systems and AI tools day to day, with the same decisions, trade-offs and team questions his readers face.", href: "/consulting", cta: "Consulting" },
          { title: "HR professional", text: "People strategy, performance and HR systems that help a growing team know its role and do its best work.", href: "/consulting", cta: "Business & HR help" },
          { title: "Speaker", text: "Keynotes, panels and workshops on building on a small budget, execution, and people in the future of work.", href: "/speaking", cta: "Speaking topics" },
        ]),
      ),
      sec(
        "How I work",
        text("stepsEyebrow", "Small heading", "How I work"),
        rich("stepsTitle", "Heading", "Understand first.\nAct with *purpose.*"),
        long("stepsAside", "Text", "Four steps behind every engagement, in this order."),
        items("steps", "Steps (4)", step, [
          { title: "Listen", text: "Understand the goals, constraints and the business as it really is." },
          { title: "Think", text: "Find the real problem underneath the symptoms before choosing a direction." },
          { title: "Solve", text: "Turn the options into one clear decision the team can get behind." },
          { title: "Act", text: "Make the next step practical, then review what changed and adjust." },
        ]),
      ),
    ],
  },

  consulting: {
    label: "Consulting",
    path: "/consulting",
    sections: [
      SEO("Business & HR consulting", "Practical business and HR consulting from George Ogunbande: clear direction, a stronger team and systems that scale, for founders, small business owners and people leaders."),
      sec(
        "Hero",
        text("heroEyebrow", "Small heading", "Business & HR consulting"),
        rich("heroTitle", "Heading", "Better business.\nBuilt around *people.*"),
        long("heroLead", "Intro", "Practical support at the intersection of people and business: the strategy, systems and conversations that help your organization move forward."),
        text("heroCta1", "Gold button", "Discuss your business"),
        text("heroCta2", "Second button", "Email George"),
      ),
      sec(
        "What we work on",
        text("areasEyebrow", "Small heading", "What we work on"),
        rich("areasTitle", "Heading", "Three areas.\n*One stronger business.*"),
        long("areasAside", "Text", "Most engagements start in one area and touch the other two. Direction shapes the team, and the team needs systems to work well."),
      ),
      sec(
        "Who it is for",
        text("whoEyebrow", "Small heading", "Who it is for"),
        rich("whoTitle", "Heading", "Built for people\n*doing the work.*"),
        long("whoAside", "Text", "For business owners and people leaders facing unclear priorities, growing teams, or HR processes that need more structure."),
        items("who", "Cards (4)", card, [
          { title: "Founders at the idea stage", text: "You have the idea and the drive. You want to test it properly and spend what little you have on the right things." },
          { title: "Small business owners", text: "The business works, but priorities compete and it is hard to see which move matters most right now." },
          { title: "People leaders and HR", text: "You need clearer roles, better performance conversations and HR processes that hold up as you grow." },
          { title: "Growing teams", text: "More people, more moving parts. You want structure that helps the team move together instead of slowing it down." },
        ]),
      ),
      sec(
        "How it works",
        text("stepsEyebrow", "Small heading", "How it works"),
        rich("stepsTitle", "Heading", "Understand first.\nAct with *purpose.*"),
        long("stepsAside", "Text", "Every engagement follows the same four steps, sized to your business."),
        items("steps", "Steps (4)", step, [
          { title: "Book a call", text: "Tell George what is happening in the business and where it feels stuck." },
          { title: "Get clear", text: "Name the real problem, the constraints and what a good outcome looks like." },
          { title: "Make a plan", text: "Agree the priorities, who owns them and the first practical step." },
          { title: "Put it to work", text: "Act on the plan, review what changed and adjust together." },
        ]),
      ),
      sec("Questions", long("faqIntro", "Intro", "Answers about scope, tailoring and booking a consulting session."), items("faq", "Questions and answers", faqItem, [FAQ_ALL[4], FAQ_ALL[5], FAQ_ALL[6]])),
    ],
  },

  speaking: {
    label: "Speaking",
    path: "/speaking",
    sections: [
      SEO("Speaking & workshops", "Book George Ogunbande for keynotes, panel conversations and practical workshops on building on a small budget, moving from ideas to execution, and people, AI and the future of work."),
      sec(
        "Hero",
        text("heroEyebrow", "Small heading", "Speaking & workshops"),
        rich("heroTitle", "Heading", "Give the room\nsomething to *act on.*"),
        long("heroLead", "Intro", "For founders, teams and organizations ready to turn a conversation into a practical next step. Keynotes, panels and workshops, tailored to your audience."),
        text("heroCta1", "Gold button", "Book George to speak"),
        text("heroCta2", "Second button", "Email George"),
        items("formats", "Formats beside the heading (3)", card, [
          { title: "Keynotes", text: "A focused talk that leaves the room with one clear idea and a next step to act on." },
          { title: "Panel conversations", text: "Honest, practical answers on building a business, leading people and handling change." },
          { title: "Workshops", text: "Hands-on sessions where teams work through a real problem and leave with a plan." },
        ]),
      ),
      sec(
        "Talks",
        text("talksEyebrow", "Small heading", "Talks"),
        rich("talksTitle", "Heading", "Four talks.\n*Each one tailored.*"),
        long("talksAside", "Text", "Hover or tap a talk to see who it is for and what it covers. Each can run as a keynote, a panel or a workshop."),
      ),
      sec(
        "Who books George",
        text("whoEyebrow", "Small heading", "Who books George"),
        rich("whoTitle", "Heading", "Rooms full of people\n*building something.*"),
        long("whoAside", "Text", "From a small association breakfast to a company-wide session, the goal is the same: a clear idea and a next step."),
        items("who", "Cards (3)", card, [
          { title: "Business associations", text: "Founders and small business owners who want ideas they can use on Monday." },
          { title: "Conferences and events", text: "A practical voice on brand, execution and the future of work." },
          { title: "Leadership and HR teams", text: "Sessions on role clarity, change, and bringing people along with new tools." },
        ]),
      ),
      sec(
        "How it works",
        text("stepsEyebrow", "Small heading", "How it works"),
        rich("stepsTitle", "Heading", "From the brief\nto the *room.*"),
        long("stepsAside", "Text", "Four steps from your first enquiry to the session itself."),
        items("steps", "Steps (4)", step, [
          { title: "Share the brief", text: "Your date, location, audience and what a useful outcome would look like." },
          { title: "Shape the session", text: "Agree the format and tailor the talk to the people in the room." },
          { title: "Deliver", text: "A practical, engaging session built around something the room can act on." },
          { title: "Follow through", text: "Talk about next steps, from books for the team to a follow-up workshop." },
        ]),
      ),
      sec("Questions", long("faqIntro", "Intro", "Answers about formats, tailoring and booking George for your event."), items("faq", "Questions and answers", faqItem, [FAQ_ALL[4], FAQ_ALL[5], FAQ_ALL[6]])),
    ],
  },

  books: {
    label: "Books",
    path: "/books",
    note: "Prices, files and the bookshop list are in Admin > Books. This is the wording around them.",
    sections: [
      SEO("Books", "Small Money Big Brand and Tales Told by an Idiot by George Ogunbande: practical frameworks and honest lessons for building a business."),
      sec(
        "Hero",
        text("heroEyebrow", "Small heading", "The books"),
        rich("heroTitle", "Heading", "Ideas you can\nput *to work.*"),
        long("heroLead", "Intro", "Practical books for founders and small business owners: frameworks for building on a small budget, and honest lessons from the mistakes along the way."),
        text("heroCta1", "Gold button", "Buy Small Money Big Brand"),
        text("heroCta2", "Second button", "Read a free chapter"),
      ),
      sec(
        "Small Money Big Brand",
        text("smbbEyebrow", "Small heading", "Small Money Big Brand"),
        rich("smbbTitle", "Heading", "Build a powerful brand,\neven on a *tight budget.*"),
        long("smbbBody", "Text", "For aspiring founders and small business owners. Six chapters connect how you think, understand customers, build systems, organize a team, show up, and keep the customers you earn."),
        text("smbbCta1", "Main button", "Buy the book"),
        text("smbbCta2", "Amazon button", "Buy on Amazon.ca"),
        text("amazonUrl", "Amazon link", "https://www.amazon.ca/SMALL-MONEY-BIG-BRAND-ENTERPRENEURS/dp/B0CSDXJ499"),
      ),
      sec(
        "Tales Told by an Idiot",
        text("talesEyebrow", "Small heading", "Stories · Mistakes · Lessons"),
        rich("talesTitle", "Heading", "Tales Told\nby an *Idiot.*"),
        long("talesBody", "Text", "Sixteen business mistakes and the lessons they leave behind. Coming soon. Join the waitlist and you'll be first to know when copies are ready."),
        text("talesDone", "Message after joining the waitlist", "You're on the list. George will email you when copies are ready."),
      ),
      sec(
        "Bookshop",
        text("shopEyebrow", "Small heading", "The bookshop"),
        rich("shopTitle", "Heading", "E-book, paperback\n*or signed.*"),
        long("shopAside", "Text", "Download the e-book straight away, or get a paperback: free pickup or drop-off in Edmonton, or delivered anywhere in Canada."),
      ),
      sec(
        "Bulk orders",
        text("bulkTitle", "Heading", "Good ideas are better shared."),
        long("bulkText", "Text", "Books for your team, event or organization. Signed copies and bulk orders go directly to George."),
        text("bulkButton", "Button", "Ask about bulk orders"),
      ),
      sec("Questions", long("faqIntro", "Intro", "Answers about the books, where to buy them and reading a sample first."), items("faq", "Questions and answers", faqItem, FAQ_ALL.slice(0, 4))),
    ],
  },

  freeChapter: {
    label: "Free chapter",
    path: "/free-chapter",
    sections: [
      SEO("Free chapter: Small Money Big Brand", "Read the first chapter of Small Money Big Brand by George Ogunbande, free, with a growth checklist to put it to work in your business."),
      sec(
        "Page",
        list("tags", "Tags under the cover", ["Chapter one", "Growth checklist", "Free"]),
        text("eyebrow", "Small heading", "Free chapter"),
        rich("title", "Heading", "Read chapter one of\n*Small Money Big Brand.*"),
        long("lead", "Intro", "Leave your email and the first chapter is yours, with a short checklist to help you put it to work in your business."),
        items("items", "What they get", card, [
          { title: "Chapter one", text: "The opening chapter of the book, free to read today." },
          { title: "The growth checklist", text: "A short list to help you act on what you read." },
        ]),
      ),
    ],
  },

  courses: {
    label: "Free courses (library)",
    path: "/courses",
    note: "Courses, lessons, prices and videos are in Admin > Courses. This is the wording of the library page and the band and footer on every course page.",
    sections: [
      SEO("Free courses: Autopilot Academy", "Short, practical courses for salons, barbers, spas, studios and other owner-run businesses. Every lesson is free. Go Pro for the workbook, templates and feedback."),
      sec(
        "Hero",
        text("heroEyebrow", "Small heading", "Autopilot Academy · Free courses"),
        rich("heroTitle", "Heading", "Get more customers.\nLearn it free. Build it this week."),
        long("heroLead", "Intro", "Short, practical courses for salons, barbers, spas, studios and other owner-run businesses. Every lesson is free. Go Pro when you want the workbook, templates and feedback to get it done."),
        text("heroScorecard", "Scorecard button", "Take the 3-minute scorecard"),
        text("heroSmall", "Small print", "No card needed to start · Your progress is saved"),
        text("pickerTitle", "Picker heading (shown when there is no welcome video)", "Not sure where to start?"),
        list("pickerQuestions", "Picker questions for courses 1, 2 and 3", ["People don’t get what you do?", "Quotes and DMs that went quiet?", "Not showing up on Google?"]),
      ),
      sec(
        "Program",
        long("programText", "Text under the program title", "Five courses, in a suggested order. Start with any of them."),
        text("certTitle", "Certificate card heading", "Certificate in Customer Growth"),
        long("certText", "Certificate card text", "Finish all 5 courses with Pro to earn it. Opens when the program is complete."),
      ),
      sec(
        "Free vs Pro",
        text("pricingEyebrow", "Small heading", "Free vs Pro"),
        text("pricingTitle", "Heading", "Learn it free. Go Pro to get it done."),
        long("pricingText", "Text", "Every lesson and video is free, forever. Pro is the doing part."),
        list("freeList", "Free: what is included", ["All lessons and videos", "Do-it-now tasks", "Progress saved"]),
        text("proTitle", "Pro: name", "Pro, one course"),
        list("proList", "Pro: what is included", ["Workbook and templates", "Feedback from George on your work", "Keep it forever"]),
        text("programTitle", "Program: name", "Customer Growth Program"),
        list("programList", "Program: what is included", ["Pro for all 5 courses", "Live build day with George", "Certificate in Customer Growth"]),
        text("pricingNote", "Note under the prices", "Prices in Canadian dollars. 14-day refund on every paid option."),
      ),
      sec(
        "Workshop band (every course page)",
        text("bandEyebrow", "Small heading", "Want it done for you?"),
        text("bandTitle", "Heading", "Join the free 2-hour Client Engine workshop"),
        long("bandText", "Text", "Build your client system live with George. Then decide if you want the Install."),
        text("bandButton", "Button", "Save my seat"),
        text("footerLine", "Footer line", "Autopilot Academy · Free courses for owner-run businesses · 14-day refund on Pro"),
      ),
    ],
  },

  scorecard: {
    label: "Scorecard",
    path: "/scorecard",
    sections: [
      SEO("The 3-minute customer scorecard", "Ten quick questions about how your business gets and keeps customers. See where you're leaking, and which free course fixes it first."),
      sec(
        "Hero",
        text("eyebrow", "Small heading", "Autopilot Academy · Free scorecard"),
        text("title", "Heading", "How well does your business get and keep customers?"),
        long("lead", "Intro", "Ten quick statements, about three minutes. Answer honestly and you'll see where customers are slipping away, and which free course fixes it first."),
      ),
      sec(
        "Questions",
        items("questions", "Statements (two per course)", [sub("course", "Course number (1 to 5)"), sub("text", "Statement", "long")], [
          { course: "1", text: "A stranger could explain what I do after reading my bio once." },
          { course: "1", text: "Most of my enquiries come from the kind of customer I actually want." },
          { course: "2", text: "I follow up every quote or enquiry at least twice before giving up." },
          { course: "2", text: "I know roughly how much money is sitting in quotes nobody answered." },
          { course: "3", text: "I show up on Google when someone nearby searches for what I do." },
          { course: "3", text: "My Google profile is complete and has reviews from the last month." },
          { course: "4", text: "My posts start conversations or bookings, not just likes." },
          { course: "4", text: "I know which of my posts actually bring in customers." },
          { course: "5", text: "I reach out to new potential customers every single week." },
          { course: "5", text: "I could name 20 people or businesses who would be ideal clients." },
        ]),
        list("areas", "Area names for courses 1 to 5", ["Being clear", "Following up", "Being found", "Posting that works", "Reaching out"]),
      ),
      sec(
        "Results",
        long("strong", "Score 16 or more", "Strong. A few small fixes and your system runs itself."),
        long("solid", "Score 10 to 15", "Solid base, with clear leaks to fix."),
        long("weak", "Score under 10", "Customers are slipping through the cracks. Good news: the fixes are simple."),
      ),
    ],
  },

  book: {
    label: "Book George",
    path: "/book",
    sections: [
      SEO("Book George", "Book George Ogunbande for a keynote, panel, workshop or consulting. Tell us about your event or your business and hear back within two working days."),
      sec(
        "Page",
        text("title", "Heading", "Book George"),
        long("lead", "Intro", "Keynotes, panels, workshops and consulting. Tell us about your event or your business and we will reply within two working days."),
        text("formTitle", "Form heading", "Tell us about your event"),
        text("nextTitle", "Side box heading", "What happens next"),
        items("steps", "What happens next", step, [
          { title: "Send your request", text: "Tell us what you have in mind. A few lines is enough." },
          { title: "We reply in two working days", text: "We confirm George's availability and ask any questions." },
          { title: "A short call to shape it", text: "Together we agree the topic, format and logistics." },
        ]),
        text("askTitle", "Question card heading", "Just have a question?"),
        long("askText", "Question card text", "Questions about a book, a course or a payment go through the contact page."),
      ),
    ],
  },

  contact: {
    label: "Contact",
    path: "/contact",
    sections: [
      SEO("Get in touch", "A question about the books, a talk for your team or help with your business? Send George a note and hear back within two working days."),
      sec(
        "Page",
        text("title", "Heading", "Get in touch"),
        long("lead", "Intro", "A question about the books, a talk for your team or help with your business? Send George a note and you'll hear back within two working days."),
        text("formTitle", "Form heading", "Send a message"),
        list("topics", "Topics in the drop-down", ["Books", "Speaking or a workshop", "Consulting or the Client Engine", "The free workshop", "Free courses", "Something else"]),
        text("bookTitle", "Booking card heading", "Book George"),
        long("bookText", "Booking card text", "Keynotes, workshops and consulting enquiries go through the booking page."),
        text("helpTitle", "Help card heading", "Help"),
        long("helpText", "Help card text", "Quick answers about the free chapter, the workshop, courses and refunds."),
      ),
    ],
  },

  help: {
    label: "Help and FAQs",
    path: "/help",
    sections: [
      SEO("Help", "Answers about the free chapter, books, the free workshop, courses, payments and refunds."),
      sec(
        "Top",
        text("title", "Heading", "How can we help?"),
        long("lead", "Intro", "Answers about the books, the free workshop, courses, payments and refunds."),
      ),
      sec(
        "Topics and answers",
        items("topics", "Topics", [sub("title", "Topic"), sub("blurb", "Short description")], [
          { title: "Books and the workshop", blurb: "The free chapter, printed books and the Client Engine workshop." },
          { title: "Free courses", blurb: "Lessons, progress and Pro." },
          { title: "Payments and refunds", blurb: "Paying, refunds and stopping emails." },
          { title: "Working with George", blurb: "Speaking and consulting requests." },
        ]),
        items("faqs", "Questions (the topic must match a topic name above)", [sub("topic", "Topic"), sub("q", "Question"), sub("a", "Answer", "long")], [
          { topic: "Books and the workshop", q: "How do I get the free chapter?", a: "Enter your email on the Free chapter page. Chapter one of Small Money Big Brand and the growth checklist arrive by email within a few minutes. Check your spam or promotions folder if you don't see them." },
          { topic: "Books and the workshop", q: "When will my printed book arrive?", a: "You'll get a confirmation email with delivery details when your order ships. Delivery is added at checkout." },
          { topic: "Books and the workshop", q: "How does the free workshop work?", a: "Register on the Client Engine page. You'll get the Zoom link by email, a reminder before it starts and, if you can't make it live, the replay for 72 hours." },
          { topic: "Free courses", q: "Are the courses really free?", a: "Yes. Every lesson video and Do-it-now task is free with an account, and your progress is saved. Pro adds the workbook, templates and feedback from George." },
          { topic: "Free courses", q: "How do I cancel All-Access?", a: "Open the Free courses page while signed in and choose Manage your All-Access subscription. You keep access until the end of the period you paid for." },
          { topic: "Payments and refunds", q: "How do I pay?", a: "Payments are by credit or debit card through Stripe, in Canadian dollars. Your card details go straight to Stripe and are never stored on this site." },
          { topic: "Payments and refunds", q: "Can I get a refund?", a: "Yes, within the limits in our Refund Policy. Email info@georgeogunbande.com with your receipt." },
          { topic: "Payments and refunds", q: "How do I stop getting emails?", a: "Click 'unsubscribe' at the bottom of any email, or email info@georgeogunbande.com. We act on it within 10 business days." },
          { topic: "Working with George", q: "How do I book George to speak or consult?", a: "Send a request on the Book George page with your date, audience and goals. George replies within two working days." },
        ]),
      ),
      sec(
        "Cards at the bottom",
        text("stillTitle", "First card heading", "Still need help?"),
        long("stillText", "First card text", "Send George a note and you'll hear back within two working days."),
        text("refundTitle", "Second card heading", "Refund policy"),
        long("refundText", "Second card text", "When and how you can get your money back."),
      ),
    ],
  },

  privacy: {
    label: "Privacy Policy",
    path: "/privacy",
    note: "Write {name}, {site}, {email} or {address} and the page fills in the business name, web address, contact email and mailing address. In the text: a line starting with ## is a heading, lines starting with - are a list, **words** are bold, *words* are italics and [text](link) is a link.",
    sections: [sec("Policy", text("effective", "Effective date", "December 11, 2026"), long("body", "Text", "This policy explains how {name} (\"we\", \"us\") collects, uses and protects personal information through {site} and the services offered there, including books, workshops, courses, consulting and speaking. We are based in Edmonton, Alberta, and handle personal information in line with Alberta's *Personal Information Protection Act* (PIPA) and other Canadian laws that apply.\n\n## 1. What we collect\n\n- **Contact details** you give us: your name, email address and, if you choose, your mobile number.\n- **Workshop registration details:** your type of business and approximate monthly revenue, so we can tailor the content.\n- **Enquiries:** what you tell us in a contact, booking or speaking request, such as your organization, event date, location and goals.\n- **Orders:** what you bought, your delivery address for printed books, and a record of the payment. Card payments are processed by Stripe; we never see or store your full card number.\n- **Course activity**, if you take a course: lessons completed and work you submit.\n- **Technical information:** basic device, browser and usage data needed to run and secure the site.\n\n## 2. Why we use it\n\n- To send what you asked for, such as the free chapter, workshop access and replays, course materials or a purchase.\n- To reply to your enquiries and deliver consulting, speaking and coaching services.\n- To process payments, refunds and deliveries.\n- To send emails or texts about news, workshops and offers, only if you have opted in.\n- To keep the site secure, prevent fraud and meet our legal obligations.\n\nWe do not sell your personal information.\n\n## 3. Consent and marketing messages\n\nBy submitting a form, you consent to us using your information for the purpose shown on that form. We only send marketing emails or texts if you have ticked a box to agree. Every marketing message identifies us and includes a way to unsubscribe, and we act on unsubscribe requests within 10 business days. You can withdraw consent at any time by unsubscribing or emailing us.\n\n## 4. Who we share it with\n\nWe share personal information only with service providers that help us run the site and our services, and only what they need: website hosting (Vercel), database and accounts (Supabase), file storage (Cloudflare), payments (Stripe), online workshops (Zoom), email delivery (Resend) and, if we send you texts, our text-message provider. We may also disclose information where the law requires it.\n\n## 5. Service providers outside Canada\n\nSome of these providers store or process personal information outside Canada, mainly in the United States. While it is there, it may be subject to the laws of that country, including lawful requests from its authorities. You can ask us about how our providers outside Canada handle personal information by contacting us at the address in section 10.\n\n## 6. Cookies\n\nWe use essential cookies to keep the site working, for example to remember your cart or keep you signed in. We also remember which link or advert brought you to the site, and we may use the Meta Pixel to measure how our Facebook and Instagram adverts perform (for example, whether someone who saw an advert later signed up). You can limit this through your browser settings or your Meta ad preferences.\n\n## 7. How long we keep it\n\nWe keep personal information only as long as we reasonably need it for the purpose it was collected or for legal and business reasons, such as tax records. When it is no longer needed, we delete it or make it anonymous.\n\n## 8. Security\n\nWe use reasonable safeguards to protect personal information, including encrypted connections, access limits and reputable providers. No system is completely secure, so please contact us right away if you think your information has been put at risk.\n\n## 9. Your rights\n\nYou can ask to see the personal information we hold about you, ask us to correct it, or ask us to delete it where we are not required to keep it. We will respond within the time Alberta law allows, normally 45 days. If you are not satisfied with our answer, you can contact the Office of the Information and Privacy Commissioner of Alberta.\n\n## 10. Contact\n\nQuestions or requests about privacy go to {name}, who is responsible for privacy at this business: [{email}](mailto:{email}) · {address}.\n\n## 11. Changes\n\nIf we make significant changes to this policy, we will update the date above and, where appropriate, let you know by email.\n\nSee also our [Terms of Use](/terms) and [Refund Policy](/refund-policy)."))],
  },

  terms: {
    label: "Terms of Use",
    path: "/terms",
    note: "Write {name}, {site}, {email} or {address} and the page fills in the business name, web address, contact email and mailing address. In the text: a line starting with ## is a heading, lines starting with - are a list, **words** are bold, *words* are italics and [text](link) is a link.",
    sections: [sec("Terms", text("effective", "Effective date", "December 11, 2026"), long("body", "Text", "These terms apply to your use of {site} and anything you buy or sign up for through it, run by {name} (\"we\", \"us\") of Edmonton, Alberta. By using the site, you agree to these terms and our [Privacy Policy](/privacy).\n\n## 1. Using the site\n\nYou may use the site for your own personal or business purposes. Don't misuse it: no attempts to break or overload it, scrape it, get around its security, or use it for anything unlawful. You must be 18 or older to make a purchase, or have a parent or guardian's permission.\n\n## 2. Accounts\n\nIf you create an account, keep your login details private and give accurate information. You are responsible for activity on your account. Tell us right away if you think someone else has accessed it.\n\n## 3. Books, courses and workshop materials\n\nWhen you buy or receive a book, course, template, replay or other material, you get a personal, non-transferable licence to use it for yourself or your own business. You may not copy, resell, share your login, record or publicly distribute it without our written permission. All content on the site, including the Small Money Big Brand frameworks, belongs to {name}.\n\n## 4. Prices and payments\n\nPrices are shown in Canadian dollars and do not include applicable taxes or delivery unless stated. Payments are processed by Stripe. Access is given, or orders are sent, once the payment is confirmed. We may change prices at any time, but a change won't affect an order you have already paid for. All-Access subscriptions renew automatically each month or year until you cancel; you can cancel at any time and keep access until the end of the period you paid for.\n\n## 5. Consulting, coaching and speaking\n\nConsulting, done-with-you programs (such as the Client Engine Install) and speaking engagements are governed by the written proposal or agreement we send you. If that agreement conflicts with these terms, the agreement applies.\n\n## 6. Refunds\n\nRefunds follow our [Refund Policy](/refund-policy).\n\n## 7. No guaranteed results\n\nOur books, workshops, courses and services share practical frameworks and examples. Results depend on your business, your market and how you apply the material, so we cannot guarantee any particular income, sales or outcome. Nothing on the site is legal, tax or financial advice.\n\n## 8. Third-party tools\n\nWe may recommend or link to other tools and websites. We are not responsible for their content, products or policies.\n\n## 9. Limitation of liability\n\nTo the extent the law allows, we are not liable for indirect or consequential losses arising from your use of the site or our materials, and our total liability for any claim is limited to the amount you paid us for the product or service the claim relates to. Nothing in these terms limits rights you have under consumer protection law that cannot be waived.\n\n## 10. Governing law\n\nThese terms are governed by the laws of the Province of Alberta and the federal laws of Canada that apply there.\n\n## 11. Changes and contact\n\nWe may update these terms; the date above shows the latest version. Questions: [{email}](mailto:{email})."))],
  },

  refunds: {
    label: "Refund Policy",
    path: "/refund-policy",
    note: "Write {email} for the contact email. In the text: a line starting with ## is a heading, lines starting with - are a list, **words** are bold and [text](link) is a link.",
    sections: [
      sec(
        "Policy",
        text("effective", "Effective date", "December 11, 2026"),
        long("intro", "Intro", "We want you to be happy with what you buy. This policy explains when you can get your money back. To ask for a refund, email [{email}](mailto:{email}) with the email you used to buy and your receipt. We reply within two working days."),
        items("rules", "Refund rules", [sub("what", "What you bought"), sub("rule", "Refund rule", "long")], [
          { what: "Free workshop", rule: "Free, so nothing to refund." },
          { what: "Workshop VIP Pass", rule: "Full refund if you ask within 7 days of buying." },
          { what: "Courses, Pro and All-Access (including the 5-Day Client Engine)", rule: "Full refund within 14 days of buying, as long as you have completed less than 30% of the lessons and have not attended a live session or received a certificate. You can cancel an All-Access subscription at any time; it then stops at the end of the period you paid for." },
          { what: "E-books and digital downloads", rule: "Because they can be kept once downloaded, they are not refundable unless the file is faulty or not as described. We'll fix or replace it first." },
          { what: "Printed books", rule: "Return an unused copy within 30 days for a refund of the book price; return shipping is paid by you. If a book arrives damaged or wrong, tell us within 14 days with a photo and we'll replace it free." },
          { what: "Preorders and waitlist orders", rule: "Full refund any time before your order ships." },
          { what: "Consulting, coaching, the Client Engine Install and speaking", rule: "Governed by the deposit and cancellation terms in your written agreement." },
        ]),
        long("body", "Text after the table", "## How refunds are paid\n\nApproved refunds go back to the original card through Stripe, in the amount you paid. Your bank usually shows it within 5 to 10 business days. Once a refund is made, access to the related course, replay or download is removed.\n\n## Not eligible\n\n- Requests made after the windows above, unless the item was faulty or not as described.\n- Accounts suspended for sharing, copying or reselling content.\n- Repeated requests that suggest the policy is being misused.\n\n## Your legal rights\n\nThis policy does not limit any rights you have under Alberta or Canadian consumer protection law."),
      ),
    ],
  },
} satisfies Record<string, PageDef>;

export type PageId = keyof typeof PAGES;
export const PAGE_IDS = Object.keys(PAGES) as PageId[];
export const isPageId = (v: string): v is PageId => v in PAGES;
