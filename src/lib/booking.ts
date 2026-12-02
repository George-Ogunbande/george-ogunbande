// Options for the Book George form (/book). Kept apart from the action file because "use server" files can only export functions.
export const BOOKING_TYPES = ["Keynote", "Panel or fireside chat", "Workshop or team session", "Business or HR consulting", "Something else"] as const;
export const BOOKING_FORMATS = ["In person", "Virtual", "Not sure yet"] as const;
