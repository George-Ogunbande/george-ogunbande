// Help page (/help) and the contact form topics, from the Website Launch Fix Kit (Sections 5 and 6).

export const CONTACT_TOPICS = ["Books", "Speaking or a workshop", "Consulting or the Client Engine", "The free workshop", "Free courses", "Something else"] as const;

export type HelpTopic = { id: string; title: string; blurb: string; faqs: { q: string; a: string }[] };

export const HELP: HelpTopic[] = [
  {
    id: "books-workshop",
    title: "Books and the workshop",
    blurb: "The free chapter, printed books and the Client Engine workshop.",
    faqs: [
      {
        q: "How do I get the free chapter?",
        a: "Enter your email on the Free chapter page. Chapter one of Small Money Big Brand and the growth checklist arrive by email within a few minutes. Check your spam or promotions folder if you don't see them.",
      },
      { q: "When will my printed book arrive?", a: "You'll get a confirmation email with delivery details when your order ships. Delivery is added at checkout." },
      {
        q: "How does the free workshop work?",
        a: "Register on the Client Engine page. You'll get the Zoom link by email, a reminder before it starts and, if you can't make it live, the replay for 72 hours.",
      },
    ],
  },
  {
    id: "courses",
    title: "Free courses",
    blurb: "Lessons, progress and Pro.",
    faqs: [
      { q: "Are the courses really free?", a: "Yes. Every lesson video and Do-it-now task is free with an account, and your progress is saved. Pro adds the workbook, templates and feedback from George." },
      { q: "How do I cancel All-Access?", a: "Open the Free courses page while signed in and choose Manage your All-Access subscription. You keep access until the end of the period you paid for." },
    ],
  },
  {
    id: "payments",
    title: "Payments and refunds",
    blurb: "Paying, refunds and stopping emails.",
    faqs: [
      { q: "How do I pay?", a: "Payments are by credit or debit card through Stripe, in Canadian dollars. Your card details go straight to Stripe and are never stored on this site." },
      { q: "Can I get a refund?", a: "Yes, within the limits in our Refund Policy. Email info@georgeogunbande.com with your receipt." },
      { q: "How do I stop getting emails?", a: "Click 'unsubscribe' at the bottom of any email, or email info@georgeogunbande.com. We act on it within 10 business days." },
    ],
  },
  {
    id: "work-with-george",
    title: "Working with George",
    blurb: "Speaking and consulting requests.",
    faqs: [{ q: "How do I book George to speak or consult?", a: "Send a request on the Book George page with your date, audience and goals. George replies within two working days." }],
  },
];
