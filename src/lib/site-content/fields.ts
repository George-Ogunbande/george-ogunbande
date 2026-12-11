// Types and helpers for the editable page wording (Admin > Website pages). Client-safe.

// text: one line. rich: short text where a new line is a line break and *words* are shown in italics.
// long: paragraphs, separated by a blank line (also supports *italics*). list: one entry per line.
// items: repeatable cards, each with its own sub-fields.
export type FieldType = "text" | "rich" | "long" | "list" | "items";
export type SubType = "text" | "rich" | "long" | "lines";
export type SubField = { key: string; label: string; type: SubType };
export type Item = Record<string, string>;
export type Value = string | string[] | Item[];
export type Field = { key: string; label: string; type: FieldType; def: Value; help?: string; sub?: SubField[] };
export type Section = { title: string; fields: Field[] };
export type PageDef = { label: string; path: string; note?: string; sections: Section[] };
export type Data = Record<string, Value>;

export const text = (key: string, label: string, def: string, help?: string): Field => ({ key, label, type: "text", def, help });
export const rich = (key: string, label: string, def: string, help?: string): Field => ({ key, label, type: "rich", def, help });
export const long = (key: string, label: string, def: string, help?: string): Field => ({ key, label, type: "long", def, help });
export const list = (key: string, label: string, def: string[], help?: string): Field => ({ key, label, type: "list", def, help });
export const items = (key: string, label: string, sub: SubField[], def: Item[], help?: string): Field => ({ key, label, type: "items", def, sub, help });
export const sub = (key: string, label: string, type: SubType = "text"): SubField => ({ key, label, type });
export const sec = (title: string, ...fields: Field[]): Section => ({ title, fields });

// Defaults merged with what was saved. A saved value of the wrong shape falls back to the default.
export function merge(def: PageDef, saved: Data | null | undefined): Data {
  const out: Data = {};
  for (const s of def.sections)
    for (const f of s.fields) {
      const v = saved?.[f.key];
      if (f.type === "items") out[f.key] = Array.isArray(v) && v.every((x) => x && typeof x === "object") ? (v as Item[]) : f.def;
      else if (f.type === "list") out[f.key] = Array.isArray(v) && v.every((x) => typeof x === "string") ? (v as string[]) : f.def;
      else out[f.key] = typeof v === "string" ? v : f.def;
    }
  return out;
}

// Read helpers for a page component.
export function reader(data: Data) {
  return {
    t: (k: string) => (typeof data[k] === "string" ? (data[k] as string) : ""),
    l: (k: string) => (Array.isArray(data[k]) ? (data[k] as string[]).filter((x) => typeof x === "string") : []),
    i: (k: string) => (Array.isArray(data[k]) ? (data[k] as Item[]).filter((x) => x && typeof x === "object") : []),
  };
}
export type Reader = ReturnType<typeof reader>;

// A "lines" sub-field split into its entries.
export const toLines = (v: string | undefined) => (v ?? "").split("\n").map((l) => l.trim()).filter(Boolean);
