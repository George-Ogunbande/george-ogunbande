// Details for the Client Engine funnel (/client-engine). Fill these in before the workshop goes live; anything left
// empty is hidden or shown as "to be announced" on the pages, so nothing shows a raw [PLACEHOLDER].
export const CE = {
  // e.g. "Thursday, 14 March"
  date: "",
  // e.g. "6:00 PM"; shown with "MT" after it
  time: "",
  // When the founding spots close, e.g. "Saturday, 16 March, 6:00 PM MT"
  deadline: "",
  // Where "Yes, upgrade me to VIP" goes (a payment link). Falls back to the contact page.
  vipUrl: "/contact",
  // Where "Join Client Engine Coaching" goes (a payment link). Falls back to the contact page.
  coachingUrl: "/contact",
  // Calendar link for the add-to-calendar button. The button is hidden when empty.
  calendarUrl: "",
  // The Install guarantee, e.g. "$5,000 in new or recovered sales in 90 days". The guarantee block is hidden when empty.
  guarantee: "",
  // A client result for the about section, e.g. "Ace Roofing: recovered $12,400 in 60 days". Hidden when empty.
  testimonial: "",
};

export const WORKSHOP_BUSINESS_TYPES = ["Contractor or trades", "Home services", "Clinic, dental or med spa", "Cleaning company", "Coach or consultant", "Salon, barber or spa", "Other small business"] as const;
export const REVENUE_BANDS = ["Under $10K", "$10K–$30K", "$30K–$100K", "$100K+"] as const;
export const AVERAGE_SALES = ["Under $300", "$300–$1,000", "$1,000–$5,000", "$5,000+"] as const;
export const BIGGEST_LEAKS = ["Missed calls and slow replies", "Quotes that go cold", "Past customers never come back", "Not sure yet"] as const;

// "Apply for a founding spot" form on /client-engine.
export const INSTALL_BUSINESS_TYPES = ["Contractor or trades", "Home services", "Clinic, dental or med spa", "Cleaning company", "Coach or consultant", "Studio, salon or spa", "Other small business"] as const;
export const INSTALL_LEAKS = ["Missed calls", "Cold quotes", "Past customers", "Not sure"] as const;

// Breakthrough and Accelerator application form (preview, Dec 2026).
export const APP_BUSINESS_TYPES = ["Contractor / trades", "Home services", "Clinic / wellness", "Cleaning company", "Coach / consultant", "Salon / studio", "Other"] as const;
export const APP_REVENUE = ["Under $10,000", "$10,000–$30,000", "$30,000–$100,000", "$100,000+"] as const;
export const APP_CUSTOMER_VALUE = ["Under $100", "$100–$299", "$300–$799", "$800+"] as const;
export const APP_ENQUIRIES = ["None yet", "1–10", "11–30", "31+"] as const;
export const APP_READY = ["Yes", "Possibly", "Not yet"] as const;
export type ApplicationKind = "breakthrough" | "accelerator";
