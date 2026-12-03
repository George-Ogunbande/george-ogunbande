// What a customer is writing about. The topic is added to the front of the subject, so it shows in the admin chat list
// and in the notification email without any database change.
export const SUPPORT_TOPICS = ["Order or payment", "A book", "A course", "Consulting or booking", "Something else"] as const;
export type SupportTopic = (typeof SUPPORT_TOPICS)[number];
