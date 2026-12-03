// Small checks shared by server actions. Server actions are public endpoints, so every value that comes from the
// browser is checked here whatever the form already does.

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export const isUuid = (v: unknown): v is string => typeof v === "string" && UUID.test(v);

// A trimmed string cut to `max`. Anything that isn't a string becomes "".
export const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

// A whole number between `min` and `max`, or null when it is missing, not a number or out of range.
export function wholeNumber(v: unknown, min: number, max: number) {
  const n = typeof v === "number" ? v : typeof v === "string" && v.trim() !== "" ? Number(v) : NaN;
  return Number.isInteger(n) && n >= min && n <= max ? n : null;
}

// Prices are stored in kobo. A paid course has to be at least ₦500 (the Paystack-friendly floor the pricing tab
// already used) and at most ₦5,000,000, which also keeps the value inside the database's integer column.
export const MIN_PAID_MINOR = 50_000;
export const MAX_PRICE_MINOR = 500_000_000;

export function checkPrice(minor: number): { minor: number } | { error: string } {
  if (!Number.isFinite(minor) || minor < 0) return { error: "Enter a price of 0 or more." };
  if (minor === 0) return { minor: 0 };
  if (minor < MIN_PAID_MINOR) return { error: "Paid courses need a price of at least ₦500. Use 0 for a free course." };
  if (minor > MAX_PRICE_MINOR) return { error: "The price can be at most ₦5,000,000." };
  return { minor };
}
