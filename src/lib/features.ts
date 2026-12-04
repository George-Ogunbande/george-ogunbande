// Feature switches: features that can be turned off or launched to staff first. Admins change them in
// Settings → Features (stored in feature_flags); anything never changed uses `initial`.

export type FeatureStatus = "off" | "staff" | "on";

export const FEATURES = {
  ai_assistant: { label: "AI assistant", description: "The floating AI helper in the app.", initial: "off" },
  ai_course_tools: { label: "AI course tools", description: "AI suggestions while creating courses: outlines, descriptions, lesson notes and covers.", initial: "on" },
  ai_lesson: { label: "Ask AI in lessons", description: "The Ask AI tab in the course player.", initial: "on" },
  support_chats: { label: "Support chats", description: "The in-site chat inbox. Staff are emailed when a customer writes. Off hides it from customers.", initial: "on" },
  announcements: { label: "Announcements", description: "Announcements to customers, in the admin and the customer menu. Newsletters are better sent from an email tool.", initial: "off" },
  badges: { label: "Badges", description: "Achievement badges for customers: awarding them, the notification and pop-up, and the Badges tab on profiles.", initial: "off" },
  referrals: { label: "Refer a friend", description: "Referral links and rewards for customers: the Refer a friend tab, welcome and reward coupons.", initial: "off" },
  tracking: { label: "Tracking", description: "The activity tracking page in the admin.", initial: "off" },
  course_browse: { label: "Browse and save courses", description: "The Browse courses and Saved links in the customer menu.", initial: "off" },
  // Course admin tabs a solo seller rarely needs. Turning one off only hides its tab; nothing is deleted.
  course_metrics: { label: "Course metrics", description: "The Course metrics tab under Courses.", initial: "off" },
  course_categories: { label: "Course categories", description: "The Categories tab under Courses.", initial: "off" },
  course_quizzes: { label: "Course quizzes", description: "The Quizzes tab under Courses.", initial: "off" },
  course_certificates: { label: "Course certificates", description: "The Certificates tab under Courses.", initial: "off" },
} satisfies Record<string, { label: string; description: string; initial: FeatureStatus }>;

export type FeatureKey = keyof typeof FEATURES;
export const FEATURE_KEYS = Object.keys(FEATURES) as FeatureKey[];
export type FeatureMap = Record<FeatureKey, boolean>;
