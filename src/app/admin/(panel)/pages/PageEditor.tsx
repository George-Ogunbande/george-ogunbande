"use client";
import { useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Plus, RotateCcw, Trash2 } from "lucide-react";
import { confirmDialog } from "@/components/dash/dialogs";
import type { Data, Field, Item, PageDef, SubField } from "@/lib/site-content/fields";
import { resetPage, savePage } from "./actions";

const HINT = "New line = line break. *Words* in stars show in italics.";

function rowsFor(v: string, min: number) {
  return Math.min(24, Math.max(min, v.split("\n").length + 1, Math.ceil(v.length / 90) + 1));
}

function Input({ id, type, value, onChange }: { id: string; type: SubField["type"] | "list"; value: string; onChange: (v: string) => void }) {
  if (type === "text") return <input id={id} value={value} onChange={(e) => onChange(e.target.value)} />;
  return <textarea id={id} value={value} rows={rowsFor(value, type === "rich" ? 2 : 3)} onChange={(e) => onChange(e.target.value)} />;
}

function ItemsField({ f, value, onChange }: { f: Field; value: Item[]; onChange: (v: Item[]) => void }) {
  const set = (i: number, key: string, v: string) => onChange(value.map((it, j) => (j === i ? { ...it, [key]: v } : it)));
  const move = (i: number, d: number) => {
    const next = [...value];
    const [x] = next.splice(i, 1);
    next.splice(i + d, 0, x);
    onChange(next);
  };
  const blank = () => Object.fromEntries((f.sub ?? []).map((s) => [s.key, ""])) as Item;
  return (
    <div className="et-field et-field-wide">
      <label>{f.label}</label>
      {f.help && <small>{f.help}</small>}
      <div style={{ display: "grid", gap: 12 }}>
        {value.map((it, i) => (
          <div key={i} className="et-card et-card-pad" style={{ display: "grid", gap: 10 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <b style={{ flex: 1 }}>
                {i + 1}. {it[f.sub?.[0]?.key ?? ""] || "New entry"}
              </b>
              <button type="button" className="et-btn et-btn-ghost et-btn-sm" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up">
                <ArrowUp size={14} />
              </button>
              <button type="button" className="et-btn et-btn-ghost et-btn-sm" disabled={i === value.length - 1} onClick={() => move(i, 1)} aria-label="Move down">
                <ArrowDown size={14} />
              </button>
              <button type="button" className="et-btn et-btn-ghost et-btn-sm" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label="Remove">
                <Trash2 size={14} />
              </button>
            </div>
            <div className="et-form-grid">
              {(f.sub ?? []).map((s) => (
                <div key={s.key} className={`et-field${s.type === "text" ? "" : " et-field-wide"}`}>
                  <label htmlFor={`${f.key}-${i}-${s.key}`}>{s.label}</label>
                  <Input id={`${f.key}-${i}-${s.key}`} type={s.type} value={it[s.key] ?? ""} onChange={(v) => set(i, s.key, v)} />
                </div>
              ))}
            </div>
          </div>
        ))}
        <div>
          <button type="button" className="et-btn et-btn-ghost" onClick={() => onChange([...value, blank()])}>
            <Plus size={15} /> Add
          </button>
        </div>
      </div>
    </div>
  );
}

// Edits one page's wording. Changes stay on screen until Save; Restore puts back the original launch wording.
export function PageEditor({ id, def, initial }: { id: string; def: PageDef; initial: Data }) {
  const [data, setData] = useState<Data>(initial);
  const [dirty, setDirty] = useState(false);
  const [msg, setMsg] = useState<{ ok?: string; error?: string } | null>(null);
  const [pending, start] = useTransition();
  const set = (key: string, v: Data[string]) => {
    setData((d) => ({ ...d, [key]: v }));
    setDirty(true);
    setMsg(null);
  };
  const defaults = Object.fromEntries(def.sections.flatMap((s) => s.fields.map((f) => [f.key, f.def])));

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await savePage(id, JSON.stringify(data));
          setMsg(r);
          if (r.ok) setDirty(false);
        });
      }}
      style={{ display: "grid", gap: 16 }}
    >
      {def.sections.map((s) => (
        <section key={s.title} className="et-card et-card-pad et-cp-sec" style={{ display: "grid", gap: 16 }}>
          <h2>{s.title}</h2>
          <div className="et-form-grid">
            {s.fields.map((f) => {
              const v = data[f.key];
              const edited = JSON.stringify(v) !== JSON.stringify(defaults[f.key]);
              const undo = edited ? (
                <button type="button" className="et-btn et-btn-ghost et-btn-sm" style={{ marginLeft: 6 }} onClick={() => set(f.key, defaults[f.key])}>
                  <RotateCcw size={11} /> Use original
                </button>
              ) : null;
              if (f.type === "items")
                return (
                  <div key={f.key} className="et-field-wide" style={{ gridColumn: "1 / -1" }}>
                    <ItemsField f={f} value={v as Item[]} onChange={(nv) => set(f.key, nv)} />
                    {undo}
                  </div>
                );
              const str = f.type === "list" ? (v as string[]).join("\n") : (v as string);
              return (
                <div key={f.key} className={`et-field${f.type === "text" ? "" : " et-field-wide"}`}>
                  <label htmlFor={`f-${f.key}`}>{f.label}</label>
                  <Input
                    id={`f-${f.key}`}
                    type={f.type === "list" ? "list" : f.type}
                    value={str}
                    onChange={(nv) => set(f.key, f.type === "list" ? nv.split("\n") : nv)}
                  />
                  <small>
                    {f.help ?? (f.type === "rich" ? HINT : f.type === "long" ? "Leave a blank line between paragraphs." : f.type === "list" ? "One per line." : "")} {undo}
                  </small>
                </div>
              );
            })}
          </div>
        </section>
      ))}

      <div className="et-card et-card-pad" style={{ position: "sticky", bottom: 12, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap", zIndex: 2 }}>
        <button type="submit" className="et-btn et-btn-primary" disabled={pending || !dirty}>
          {pending ? "Saving…" : "Save changes"}
        </button>
        <a href={def.path} target="_blank" rel="noopener noreferrer" className="et-btn et-btn-ghost">
          View page
        </a>
        <span style={{ flex: 1 }} className="et-muted">
          {msg?.error ? <span className="et-flash et-flash-warn">{msg.error}</span> : msg?.ok ? msg.ok : dirty ? "You have unsaved changes." : ""}
        </span>
        <button
          type="button"
          className="et-btn et-btn-ghost"
          disabled={pending}
          onClick={async () => {
            if (!(await confirmDialog({ title: "Restore the original wording?", body: "Every field on this page goes back to the wording the site launched with.", confirmLabel: "Restore" }))) return;
            start(async () => {
              const r = await resetPage(id);
              setMsg(r);
              if (r.ok) {
                setData(defaults as Data);
                setDirty(false);
              }
            });
          }}
        >
          Restore original
        </button>
      </div>
    </form>
  );
}
