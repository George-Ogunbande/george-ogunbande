// Display helpers shared by the dashboards.

// Prices are in Canadian dollars, stored in cents. Cents are shown only when there are some (29 or 29.99).
const money = (minor: number, currency: string) =>
  new Intl.NumberFormat("en-CA", { style: "currency", currency, minimumFractionDigits: minor % 100 ? 2 : 0, maximumFractionDigits: 2 }).format(minor / 100);

export function formatPrice(minor: number, currency = "CAD") {
  if (minor === 0) return "Free";
  return money(minor, currency);
}

export function formatDate(value: string | null) {
  if (!value) return "";
  return new Date(value).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

export function formatDuration(seconds: number | null) {
  if (!seconds) return "";
  const m = Math.round(seconds / 60);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  return m % 60 ? `${h}h ${m % 60}m` : `${h}h`;
}

export function percent(done: number, total: number) {
  return total ? Math.round((done / total) * 100) : 0;
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

// Always a number, never "Free". For money totals and ledgers.
export function formatMoney(minor: number, currency = "CAD") {
  return money(minor, currency);
}

export function compactMoney(minor: number) {
  const n = minor / 100;
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(n >= 10_000_000 ? 0 : 1)}m`;
  if (n >= 1_000) return `$${(n / 1_000).toFixed(n >= 10_000 ? 0 : 1)}k`;
  return `$${Math.round(n)}`;
}

export function formatDateTime(value: string | null) {
  if (!value) return "";
  return new Date(value).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
}

// Dollar input ("1,500" or "29.99") to cents.
export function toMinor(input: string) {
  const n = Number(input.replace(/[^\d.]/g, "") || 0);
  return Number.isFinite(n) ? Math.round(n * 100) : 0;
}

export function formatBytes(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 ** 2) return `${(n / 1024).toFixed(0)} KB`;
  if (n < 1024 ** 3) return `${(n / 1024 ** 2).toFixed(1)} MB`;
  return `${(n / 1024 ** 3).toFixed(2)} GB`;
}
