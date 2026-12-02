import { currentYear, getBrand } from "@/lib/brand";

const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

// Name and initials come from Admin > Settings > Branding.
export async function CeMark() {
  const { name } = await getBrand();
  return (
    <div className="ce-mark">
      <span>{initials(name)}</span>
      {name}
    </div>
  );
}

export async function CeFoot({ children }: { children?: React.ReactNode }) {
  const [{ name }, year] = await Promise.all([getBrand(), currentYear()]);
  return (
    <div className="ce-foot">
      <span>© {year} {name}</span>
      {children}
    </div>
  );
}

export const Check = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M5 12l5 5L20 7" />
  </svg>
);

export const Shield = () => (
  <svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="#1a1205" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <path d="M8.5 12l2.5 2.5 4.5-5" />
  </svg>
);
