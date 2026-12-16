import { Fragment, useState, type ReactNode } from "react";
import { LandingContent } from "./LandingContent";
import { Icon, icons, StrengthRings } from "./Shell";

export const lockIcon = "M7 11V8a5 5 0 0110 0v3M5 11h14v10H5z";

export interface Lane { label: string; sub: string; kind: "field" | "online"; days: number[] }

/* The landing, blurred and dimmed, with the card on top. */
export function DrawerStage({ selectedId, children, overlay }: { selectedId: string; children: ReactNode; overlay?: ReactNode }) {
  return (
    <div className="a2 a2-stage">
      <div className="a2-backdrop-page" aria-hidden="true">
        <LandingContent selectedId={selectedId} />
      </div>
      <div className="a2-scrim" aria-hidden="true" />
      <aside className="a2-drawer" aria-label="Insight card">{children}</aside>
      {overlay}
    </div>
  );
}

export interface Metric { label: string; value: string; note: string; tone?: "high" | "medium"; rings?: boolean }

export function DrawerHead({
  position, badge, saveButton, toast, tags, title, meta, notice, metrics,
}: {
  position: string;
  badge?: string;
  saveButton?: boolean;
  toast?: ReactNode;
  tags: ReactNode;
  title: string;
  meta: string;
  notice?: ReactNode;
  metrics: Metric[];
}) {
  return (
    <header className="a2-drawer-head">
      <div className="a2-drawer-nav">
        <button type="button" className="a2-sq-btn" aria-label="Close insight card"><Icon d={icons.close} small /></button>
        <span className="a2-drawer-pos">{position}</span>
        {badge && <span className="a2-unsaved">{badge}</span>}
        <span className="a2-flex" />
        {saveButton && <button type="button" className="a2-btn sm light">Save edits</button>}
        <button type="button" className="a2-sq-btn" aria-label="Previous insight"><Icon d={icons.left} small /></button>
        <button type="button" className="a2-sq-btn" aria-label="Next insight"><Icon d={icons.right} small /></button>
      </div>
      {toast}
      <div className="a2-drawer-tags">{tags}</div>
      <h2>{title}</h2>
      <p className="a2-drawer-meta">{meta}</p>
      {notice}
      <div className="a2-metrics">
        {metrics.map((m) => (
          <div key={m.label} className="a2-metric">
            <small>{m.label}</small>
            <div className={`a2-metric-val${m.tone ? ` ${m.tone}` : ""}`}>
              {m.tone && <i className="a2-urg-dot" style={{ background: m.tone === "high" ? "#FF7875" : "#F5B041" }} />}
              {m.rings && <StrengthRings size={26} onDark />}
              {m.value}
            </div>
            <p>{m.note}</p>
          </div>
        ))}
      </div>
    </header>
  );
}

export function HoldNotice({ title, text }: { title: string; text: string }) {
  return (
    <div className="a2-hold-notice" role="status">
      <span className="mk"><Icon d={icons.flag} small /></span>
      <div><b>{title}</b><p>{text}</p></div>
    </div>
  );
}

/* month: the month of the tick days; days above 30 roll into December (for charts that start in November). */
export function ConvergenceChart({ lanes, start, end, ticks, nodeLabel, month = "Dec" }: { lanes: Lane[]; start: number; end: number; ticks: number[]; nodeLabel: string; month?: string }) {
  const laneYs = lanes.map((_, i) => 42 + i * 50);
  const bottom = laneYs[laneYs.length - 1];
  const height = bottom + 50;
  const node = { x: 586, y: (laneYs[0] + bottom) / 2 };
  const xForDay = (d: number) => 156 + ((d - start) / (end - start)) * 334;
  return (
    <svg className="a2-chart-svg" viewBox={`0 0 650 ${height}`} role="img" aria-label={`Signals from ${lanes.map((l) => l.label).join(", ")} converging into 1 insight`}>
      <g stroke="#E2E8F0" strokeWidth="1">
        {laneYs.map((y, i) => <line key={i} x1="138" y1={y} x2="532" y2={y} />)}
      </g>
      {lanes.map((lane, i) => (
        <g key={lane.label}>
          <text x="4" y={laneYs[i] - 2} fill="#0F172A" fontSize="12" fontWeight="600">{lane.label}</text>
          <text x="4" y={laneYs[i] + 13} fill="#64748B" fontSize="10.5">{lane.sub}</text>
        </g>
      ))}
      {ticks.map((t) => <text key={t} x={xForDay(t)} y={height - 12} textAnchor="middle" fill="#64748B" fontSize="10.5">{month !== "Dec" && t > 30 ? `${t - 30} Dec` : `${t} ${month}`}</text>)}
      <g fill="none" stroke="#9BB6D3" strokeWidth="1.2" opacity="0.72">
        {lanes.flatMap((lane, i) =>
          lane.days.map((d, j) => {
            const x = xForDay(d);
            const y = laneYs[i];
            const mx = (x + node.x) / 2;
            return <path key={`${lane.label}-${j}`} d={`M${x} ${y} C${mx} ${y}, ${mx} ${node.y}, ${node.x - 24} ${node.y}`} />;
          }),
        )}
      </g>
      {lanes.flatMap((lane, i) =>
        lane.days.map((d, j) =>
          lane.kind === "field" ? (
            <circle key={`${lane.label}-d-${j}`} cx={xForDay(d)} cy={laneYs[i]} r="4.2" fill="#14487E" />
          ) : (
            <circle key={`${lane.label}-d-${j}`} cx={xForDay(d)} cy={laneYs[i]} r="4.2" fill="#FFFFFF" stroke="#00C1DE" strokeWidth="2" />
          ),
        ),
      )}
      <circle cx={node.x} cy={node.y} r="22" fill="#FFFFFF" stroke="#14487E" strokeWidth="2" />
      <circle cx={node.x} cy={node.y} r="14" fill="none" stroke="#14487E" strokeWidth="1.8" opacity="0.75" />
      <circle cx={node.x} cy={node.y} r="7" fill="none" stroke="#14487E" strokeWidth="1.8" />
      <circle cx={node.x} cy={node.y} r="2.5" fill="#14487E" />
      <text x={node.x} y={node.y + 38} textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="600">1 insight</text>
      <text x={node.x} y={node.y + 53} textAnchor="middle" fill="#64748B" fontSize="11">{nodeLabel}</text>
    </svg>
  );
}

export function PictureSection({ meta, chart, whyLabel, why }: { meta: string; chart: ReactNode; whyLabel: string; why: [boolean, string][] }) {
  return (
    <>
      <div className="a2-sec-head">
        <span>How the picture formed</span>
        <span className="a2-legend">
          <span><i className="a2-leg-dot" />Field report</span>
          <span><i className="a2-leg-ring" />Online source</span>
        </span>
        <span className="a2-sec-meta">{meta}</span>
      </div>
      <div className="a2-chart-box">
        {chart}
        <div className="a2-why-row">
          <b>{whyLabel}</b>
          {why.map(([ok, text]) => (
            <span key={text} className={`a2-tag ${ok ? "green" : "neutral"}`}>{ok ? "✓" : "–"} {text}</span>
          ))}
        </div>
      </div>
    </>
  );
}

export interface SignalRow { n: number; source: string; text: ReactNode; meta: string; market?: string; marketAccent?: boolean }

export function KeySignals({ meta, rows, children }: { meta: ReactNode; rows: SignalRow[]; children?: ReactNode }) {
  return (
    <>
      <div className="a2-sec-head" style={{ marginTop: 22 }}>
        <span>Key signals</span>
        <span className="a2-sec-meta">{meta}</span>
      </div>
      <div className="a2-signals-list">
        {rows.map((s) => (
          <div key={s.n} className="a2-signal-row">
            <span className="a2-sig-num">{s.n}</span>
            <span className="a2-sig-src">{s.source}</span>
            <span className="a2-sig-text">{s.text}</span>
            <span className="a2-sig-right">
              {s.market && <span className={`a2-tag market${s.marketAccent ? " accent" : ""}`}>{s.market}</span>}
              <span>{s.meta}</span>
            </span>
          </div>
        ))}
      </div>
      {children}
    </>
  );
}

export function HistoryList({ items, boxed }: { items: [string, string][]; boxed?: boolean }) {
  const list = (
    <dl className="a2-hist">
      {items.map(([when, what]) => (
        <Fragment key={when + what}><dt>{when}</dt><dd>{what}</dd></Fragment>
      ))}
    </dl>
  );
  if (boxed) {
    return <section className="a2-panel tint" aria-label="History"><h3>History</h3>{list}</section>;
  }
  return (
    <>
      <div className="a2-sec-head" style={{ marginTop: 22 }}><span>History</span></div>
      {list}
    </>
  );
}

export function EditCardButton() {
  return (
    <button type="button" className="a2-btn outline wide">
      <Icon d={icons.pencil} small />
      Edit insight card
    </button>
  );
}

export function LockedSend({ text }: { text: string }) {
  return (
    <section className="a2-panel tint" aria-label="Send this insight">
      <h3>Send this insight</h3>
      <p className="a2-locked"><Icon d={lockIcon} small />{text}</p>
    </section>
  );
}

export const DRAFT =
  "Olympus is short of biopsy forceps and snares in your market until January. Please check which accounts we can offer alternatives to this week.";

export function SendPanel({ onSend, sending }: { onSend?: () => void; sending?: boolean }) {
  const [recipients, setRecipients] = useState(["Marketing manager, Italy", "Marketing manager, Spain", "Marketing manager, France"]);
  const [message, setMessage] = useState("");
  return (
    <section className="a2-panel tint" aria-label="Send this insight">
      <h3>Send this insight</h3>
      <label className="a2-field-label" htmlFor="a2-to-input">To</label>
      <input id="a2-to-input" type="text" className="a2-input" placeholder="Name, team or email" />
      <p className="a2-field-label">Suggested</p>
      <div className="a2-chips">
        {recipients.map((role) => (
          <span key={role} className="a2-chip">
            {role}
            <button type="button" aria-label={`Remove ${role}`} onClick={() => setRecipients((p) => p.filter((r) => r !== role))}>
              <Icon d={icons.close} small />
            </button>
          </span>
        ))}
      </div>
      <button type="button" className="a2-add-link">+ Add a person</button>
      <div className="a2-field-label" style={{ marginTop: 14 }}>
        <label htmlFor="a2-msg-input">Message</label>
        <button type="button" className="a2-ai-chip soft" onClick={() => setMessage(DRAFT)}>
          <Icon d={icons.spark} small />
          Draft with AI
        </button>
      </div>
      <textarea id="a2-msg-input" className="a2-textarea" placeholder="Write a message to go with this insight" value={message} onChange={(e) => setMessage(e.target.value)} />
      <button type="button" className="a2-btn primary wide" style={{ marginTop: 12 }} onClick={onSend} disabled={sending}>
        {sending ? <span className="a2-spin" aria-label="Sending" /> : <Icon d={icons.send} small />}
        Send this insight now
      </button>
    </section>
  );
}

export const BACKORDER_METRICS = (spreadNote: string): Metric[] => [
  { label: "Urgency", value: "High", note: "Accounts are short of product today", tone: "high" },
  { label: "Strength", value: "Strong", note: "Field and online agree · no conflicts", rings: true },
  { label: "Spread", value: "3 markets", note: spreadNote },
];

export const CLIPS_METRICS: Metric[] = [
  { label: "Urgency", value: "Medium", note: "Tenders are open this quarter", tone: "medium" },
  { label: "Strength", value: "Moderate", note: "3 field reports and 1 online source agree", rings: true },
  { label: "Spread", value: "1 market", note: "United Kingdom, field and online" },
];

export const CLIPS_LANES: Lane[] = [
  { label: "UK", sub: "3 field reports", kind: "field", days: [8.95, 9.5, 10.9] },
  { label: "Online", sub: "1 source", kind: "online", days: [9.95] },
];

export const CLIPS_HISTORY: [string, string][] = [
  ["Today 06:00", "AI flagged a competitor price in 1 of 4 signals"],
  ["11 Dec", "AI linked a 4th signal"],
  ["10 Dec", "AI raised strength to Moderate"],
  ["9 Dec", "Insight created from a field signal"],
];

export function ClipsTags() {
  return (
    <>
      <span className="a2-tag dark">Tender activity</span>
      <span className="a2-tag dark">Micro-Tech</span>
      <span className="a2-tag dark">UK</span>
      <span className="a2-tag dark-hold"><Icon d={icons.flag} small />Pricing mention</span>
    </>
  );
}

export const CLIPS_SIGNALS_START: SignalRow[] = [
  { n: 1, source: "Field rep, UK North", text: "Two hospitals said Micro-Tech is offering its clip range in their current tenders.", meta: "Field · 9 Dec" },
  { n: 2, source: "UK tender portal", text: "Micro-Tech is listed as a bidder for endoscopic clips in a regional framework.", meta: "Online · 10 Dec" },
];
