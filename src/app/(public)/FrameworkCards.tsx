import Link from "next/link";
import { Lightbulb, Megaphone, Repeat, Search, Users, Workflow } from "lucide-react";

const ICONS = [Lightbulb, Search, Workflow, Users, Megaphone, Repeat];

export type Framework = { name: string; title: string; text: string };

// Coloured cards, one per framework: icon and framework name up top, a plain-language heading below. Hover or focus reveals the description.
export function FrameworkCards({ items }: { items: Framework[] }) {
  return (
    <div className="gx-fw-grid">
      {items.map((f, i) => {
        const Icon = ICONS[i % ICONS.length];
        return (
          <Link key={f.name} href="/books" className={`gx-fw-card is-c${i + 1}`}>
            <span className="gx-fw-top">
              <span className="gx-fw-icon" aria-hidden="true">
                <Icon size={18} />
              </span>
              <span className="gx-fw-name">{f.name}</span>
            </span>
            <span className="gx-fw-body">
              <span className="gx-fw-title">{f.title}</span>
              <span className="gx-fw-more">
                <span className="gx-fw-inner">
                  <span className="gx-fw-text">{f.text}</span>
                </span>
              </span>
            </span>
          </Link>
        );
      })}
    </div>
  );
}
