import { Fragment } from "react";

// Renders wording edited in Admin > Website pages: a new line becomes a line break and *words* become italics.
function inline(text: string, key: string) {
  return text.split(/(\*[^*\n]+\*)/g).map((part, i) =>
    part.length > 2 && part.startsWith("*") && part.endsWith("*") ? <em key={`${key}-${i}`}>{part.slice(1, -1)}</em> : <Fragment key={`${key}-${i}`}>{part}</Fragment>,
  );
}

export function Rich({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <>
      {lines.map((line, i) => (
        <Fragment key={i}>
          {i > 0 && <br />}
          {inline(line, String(i))}
        </Fragment>
      ))}
    </>
  );
}

// Paragraphs separated by a blank line, each as its own <p>.
export function Paras({ text, className }: { text: string; className?: string }) {
  return (
    <>
      {text
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean)
        .map((p, i) => (
          <p key={i} className={className}>
            <Rich text={p} />
          </p>
        ))}
    </>
  );
}

// Plain text for metadata and attributes: drops the *italics* markers and joins lines.
export const plain = (text: string) => text.replace(/\*([^*\n]+)\*/g, "$1").replace(/\s*\n\s*/g, " ").trim();

// Fill {name}, {site}, {email} and {address} style placeholders.
export const fill = (text: string, vars: Record<string, string>) => text.replace(/\{(\w+)\}/g, (m, k: string) => vars[k] ?? m);

// **bold**, *italics* and [text](link) inside a line of a document.
function docInline(text: string, key: string): React.ReactNode[] {
  return text.split(/(\*\*[^*]+\*\*|\*[^*\n]+\*|\[[^\]]+\]\([^)\s]+\))/g).map((part, i) => {
    const k = `${key}-${i}`;
    if (/^\*\*[^*]+\*\*$/.test(part)) return <strong key={k}>{part.slice(2, -2)}</strong>;
    if (/^\*[^*\n]+\*$/.test(part)) return <em key={k}>{part.slice(1, -1)}</em>;
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/);
    if (link) {
      const safe = /^(https?:|mailto:|\/|#)/i.test(link[2]) ? link[2] : "#";
      const external = /^https?:/i.test(safe);
      return (
        <a key={k} href={safe} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>
          {link[1]}
        </a>
      );
    }
    return <Fragment key={k}>{part}</Fragment>;
  });
}

// A simple document (the legal pages): "## " starts a heading, lines starting "- " make a list, the rest are paragraphs.
export function Doc({ text, vars = {} }: { text: string; vars?: Record<string, string> }) {
  const blocks = fill(text, vars)
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);
  return (
    <>
      {blocks.map((b, i) => {
        // Headings get an id ("## 7. No guaranteed results" -> #7-no-guaranteed-results) so footers can link to them.
        if (b.startsWith("## "))
          return (
            <h2 key={i} id={b.slice(3).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}>
              {docInline(b.slice(3), String(i))}
            </h2>
          );
        const lines = b.split("\n").map((l) => l.trim());
        if (lines.every((l) => l.startsWith("- ")))
          return (
            <ul key={i}>
              {lines.map((l, j) => (
                <li key={j}>{docInline(l.slice(2), `${i}-${j}`)}</li>
              ))}
            </ul>
          );
        return <p key={i}>{docInline(lines.join(" "), String(i))}</p>;
      })}
    </>
  );
}

// Inline-only version for one line of a document (table cells, intros).
export function DocLine({ text, vars = {} }: { text: string; vars?: Record<string, string> }) {
  return <>{docInline(fill(text, vars), "l")}</>;
}
