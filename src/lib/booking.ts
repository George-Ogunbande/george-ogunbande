// Options and shared types for the Book George flow (/book and Admin > Bookings). Kept apart from the action files
// because "use server" files can only export functions.
export const BOOKING_TYPES = ["Keynote", "Panel or fireside chat", "Workshop or team session", "Business or HR consulting", "Something else"] as const;
export const BOOKING_FORMATS = ["In person", "Virtual", "Not sure yet"] as const;

export const BOOKING_STATUSES = ["new", "contacted", "confirmed", "declined", "done"] as const;
export type BookingStatus = (typeof BOOKING_STATUSES)[number];

// Colour of the status pill in the admin list.
export const BOOKING_TONE: Record<BookingStatus, "blue" | "amber" | "green" | "red" | "grey"> = {
  new: "blue",
  contacted: "amber",
  confirmed: "green",
  declined: "red",
  done: "grey",
};

export type BookingRow = {
  id: string;
  name: string;
  email: string;
  organisation: string | null;
  engagement: string;
  format: string;
  event_date: string | null;
  location: string | null;
  audience: string | null;
  message: string;
  status: BookingStatus;
  notes: string | null;
  created_at: string;
};
