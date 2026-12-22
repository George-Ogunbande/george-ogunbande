"use client";

import { useState } from "react";

// ── Inside the scorecard: three example businesses ──────────────────────────────────────────────
const CASES = {
  Coach: {
    story: "The referral partner went quiet.",
    text: "Your last three clients came through one introduction partner. This month nobody has sent anyone, and there’s no other way for new people to find you.",
    probe: "Where did your last five enquiries come from?",
    scores: [2, 6, 6],
    note: "Fill first",
  },
  Consultant: {
    story: "The proposal went out. The conversation stopped.",
    text: "You had a promising call and sent a quote on Friday. Two weeks later, you’re still waiting for a reply. Neither of you agreed on a decision date.",
    probe: "How many open proposals have a follow-up date on your calendar?",
    scores: [7, 2, 6],
    note: "Follow Up first",
  },
  "Service owner": {
    story: "A happy client never came back.",
    text: "A regular finished her last appointment in the spring. Nobody has booked her in since, and nobody asked whether she needed anything.",
    probe: "How many past clients have a check-in date on your calendar?",
    scores: [6, 7, 2],
    note: "Keep first",
  },
} as const;
type CaseName = keyof typeof CASES;
const AREAS = ["Get clients", "Follow up", "Keep clients"];

export function SampleReport() {
  const [pick, setPick] = useState<CaseName>("Consultant");
  const c = CASES[pick];
  const total = c.scores.reduce((a, b) => a + b, 0);
  const low = Math.min(...c.scores);
  return (
    <>
      <div className="gf-cases" role="group" aria-label="Sample businesses">
        {(Object.keys(CASES) as CaseName[]).map((k) => (
          <button key={k} type="button" aria-pressed={pick === k} onClick={() => setPick(k)}>
            {k}
          </button>
        ))}
      </div>
      <div className="gf-sample" aria-live="polite">
        <div className="gf-story">
          <h3>{c.story}</h3>
          <p>{c.text}</p>
          <p className="gf-probe">
            <b>First question to ask</b>
            {c.probe}
          </p>
        </div>
        <div className="gf-report">
          <div className="gf-paper">
            <div className="gf-row">
              EXAMPLE ONLY <span>{total} / 24 POINTS</span>
            </div>
            <h3>Sample score · {Math.round((total / 24) * 100)}/100</h3>
            {AREAS.map((a, i) => (
              <div key={a} className={`gf-score${c.scores[i] === low ? " prior" : ""}`}>
                {a}
                <strong>{c.scores[i]}/8</strong>
                <div className="gf-bar">
                  <div style={{ width: `${(c.scores[i] / 8) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
          <div className="gf-note">{c.note}</div>
        </div>
      </div>
    </>
  );
}

// ── Interactive client funnel ───────────────────────────────────────────────────────────────────
const STAGES = [
  { label: "Enquiries", hint: "Asked about your service", tip: "Where did these people find you? Write the source next to each of your last five enquiries." },
  { label: "Conversations", hint: "Had a two-way conversation", tip: "How quickly did you reply? Count how many of your last five enquiries waited more than a day for an answer." },
  { label: "Paying clients", hint: "Bought at least once", tip: "Check your last five quotes. How many included a date to talk through the decision? Start with the ones still waiting for an answer." },
  { label: "Repeat clients", hint: "Bought more than once", tip: "Who finished working with you in the last six months? Put a check-in date on your calendar for each one." },
];
const EXAMPLE = [40, 24, 8, 3];
const pct = (n: number) => `${Number(n.toFixed(1))}%`;

export function FlowFunnel() {
  const [vals, setVals] = useState<string[]>(EXAMPLE.map(String));
  const [custom, setCustom] = useState(false);
  const [sel, setSel] = useState(2);
  const n = vals.map((v) => Math.max(0, Math.floor(Number(v) || 0)));
  const bad = n.findIndex((v, i) => i > 0 && v > n[i - 1]);
  const alert = vals.some((v) => v === "") ? "Enter a number for every stage." : bad > 0 ? `${STAGES[bad].label} can’t be more than ${STAGES[bad - 1].label.toLowerCase()}.` : "";
  const rate = (i: number) => (n[i - 1] ? (n[i] / n[i - 1]) * 100 : 0);
  let worst = 1;
  for (let i = 2; i < 4; i++) if (100 - rate(i) > 100 - rate(worst)) worst = i;
  const set = (next: number[], isCustom: boolean) => {
    setVals(next.map(String));
    setCustom(isCustom);
  };
  return (
    <div className="gf-flow">
      <div className="gf-flow-in">
        <div className="gf-flow-top">
          <b>{custom ? "Your numbers" : "Example numbers"}</b>
          <button type="button" onClick={() => set(EXAMPLE, false)}>
            Reset example
          </button>
        </div>
        {STAGES.map((s, i) => (
          <div className="gf-flow-row" key={s.label}>
            <label htmlFor={`flowN${i}`}>
              {s.label}
              <small>{s.hint}</small>
            </label>
            <input
              id={`flowN${i}`}
              type="number"
              min={0}
              max={999999}
              step={1}
              inputMode="numeric"
              required
              value={vals[i]}
              aria-describedby="flowAlert"
              onChange={(e) => {
                const next = [...vals];
                next[i] = e.target.value;
                setVals(next);
                setCustom(true);
              }}
            />
            <span>{i === 0 ? "Start" : pct(rate(i))}</span>
          </div>
        ))}
        <small>Percentages show how many moved on from the previous stage. Your entries stay on this page.</small>
        <div role="alert" id="flowAlert" className="gf-alert">
          {alert}
        </div>
        <div className="gf-presets">
          <button type="button" onClick={() => set([40, 12, 5, 2], true)}>
            Try fewer replies
          </button>
          <button type="button" onClick={() => set([40, 24, 8, 1], true)}>
            Try fewer returns
          </button>
        </div>
      </div>
      <div className="gf-flow-out">
        <div className="gf-flow-top">
          <span>Enquiries that became clients</span>
          <b>{n[0] ? pct((n[2] / n[0]) * 100) : "0%"}</b>
        </div>
        <div className="gf-chart" role="group" aria-label="Select a stage to explore it">
          {STAGES.map((s, i) => (
            <button key={s.label} type="button" aria-pressed={sel === i} onClick={() => setSel(i)}>
              <i style={{ width: `${n[0] ? Math.max(4, (n[i] / n[0]) * 100) : 4}%` }} />
              <strong>{n[i]}</strong>
              <span>{s.label}</span>
            </button>
          ))}
        </div>
        <small>Select a stage to explore it. Shapes are illustrative.</small>
        {!alert && (
          <>
            <div className="gf-summary" aria-live="polite">
              Largest percentage drop
              <strong>
                {STAGES[worst - 1].label} → {STAGES[worst].label} · {pct(100 - rate(worst))}
              </strong>
            </div>
            <div className="gf-detail" aria-live="polite">
              <strong>{STAGES[sel].label}</strong>
              {sel === 0 ? ` · ${n[0]} people asked about your service.` : ` · ${n[sel]} of ${n[sel - 1]} reached this stage. ${n[sel - 1] - n[sel]} didn’t move forward.`}
              <p>{STAGES[sel].tip}</p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// ── What could those gaps be worth? ─────────────────────────────────────────────────────────────
const cad = (v: number) => `$${Math.round(v).toLocaleString("en-CA")}`;

export function ValueCalc({ children }: { children: React.ReactNode }) {
  const [missed, setMissed] = useState("4");
  const [ticket, setTicket] = useState("800");
  const m = Math.max(0, Number(missed) || 0);
  const t = Math.max(0, Number(ticket) || 0);
  return (
    <div className="gf-value">
      <div>
        {children}
        <div className="gf-fields">
          <label>
            Missed sales per month
            <input type="number" inputMode="numeric" min={0} max={100000} step={1} value={missed} required onChange={(e) => setMissed(e.target.value)} />
          </label>
          <label>
            Average sale (CAD)
            <input type="number" inputMode="decimal" min={0} max={10000000} step={0.01} value={ticket} required onChange={(e) => setTicket(e.target.value)} />
          </label>
        </div>
      </div>
      <div className="gf-total">
        <p className="gr-eyebrow">Illustrative annual sales · CAD</p>
        <output aria-live="polite">{cad(m * t * 12)}</output>
        <div className="gf-math">
          {m} × {cad(t)} × 12 months
        </div>
        <small>Assumes the same volume every month. Actual sales depend on how many opportunities you can recover.</small>
      </div>
    </div>
  );
}
