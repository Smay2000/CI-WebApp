import { useState, type ReactNode } from "react";
import { AiChip, AppShell, Icon, icons, StrengthRings, UrgencyLabel } from "./Shell";
import { INSIGHTS, type InsightRowData } from "./data";

export type LandingMode = "default" | "select" | "urgent" | "split";
type TabId = "all" | "new" | "hold" | "sent";

const SHORT: Record<string, string> = {
  "olympus-backorder": "Olympus backorder",
  "cook-eol": "Cook Medical",
  "microtech-evt": "Micro-Tech EVT",
  "steris-510k": "STERIS",
};

const NEW_IDS = ["olympus-backorder", "cook-eol"];

const WHY_NOW: Record<string, string> = {
  "olympus-backorder":
    "A third market reported it today, and accounts are short of stock this week. Offer our forceps and snares before Olympus recovers in January.",
  "cook-eol": "The end-of-life notice was published yesterday. Danish accounts choose a new supplier before March.",
};

function Header({ mode }: { mode: LandingMode }) {
  return (
    <section className="a2-dark-header" aria-label="Insights Library summary">
      <p className="a2-eyebrow">INSIGHTS LIBRARY</p>
      <h1>All Insights</h1>
      <p className="a2-header-sub">
        Field reports and online research on the same topic are linked into one insight, then ranked by how urgent it is and how strong the evidence is.
      </p>
      <div className="a2-summary-strip">
        <div className="a2-summary-ai">
          <AiChip>AI summary · this week</AiChip>
          <p>Two competitors have supply problems we can act on, and Micro-Tech has launched against Endo-SPONGE.</p>
          <small>46 signals were linked into 6 insights overnight.</small>
        </div>
        <div className={`a2-kpi urgent${mode === "urgent" ? " on" : ""}`}>
          <b>2</b>
          <span>urgent</span>
          {mode === "urgent" ? (
            <span className="a2-kpi-link static">Showing below</span>
          ) : (
            <button type="button" className="a2-kpi-link">Review urgent →</button>
          )}
        </div>
        <div className="a2-kpi new">
          <b>3</b>
          <span>new, not yet reviewed</span>
        </div>
        <div className="a2-kpi">
          <b>1</b>
          <span>sent in the 2 Dec digest</span>
        </div>
      </div>
    </section>
  );
}

function Filters() {
  const [tab, setTab] = useState<TabId>("all");
  const tabs: [TabId, string, number][] = [["all", "All", 6], ["new", "New", 3], ["hold", "Compliance hold", 1], ["sent", "Sent", 1]];
  return (
    <div className="a2-filters">
      <div className="a2-seg" role="tablist" aria-label="Filter insights">
        {tabs.map(([id, label, n]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? "active" : ""} onClick={() => setTab(id)}>
            {label} <em>{n}</em>
          </button>
        ))}
      </div>
      <div className="a2-dropdowns">
        <button type="button" className="a2-dd">Competitor <Icon d={icons.down} small /></button>
        <button type="button" className="a2-dd">Country <Icon d={icons.down} small /></button>
        <button type="button" className="a2-dd">Franchise <Icon d={icons.down} small /></button>
      </div>
    </div>
  );
}

function RowTitle({ row }: { row: InsightRowData }) {
  return (
    <div className="a2-row-title">
      <span>
        <span className="a2-row-comp">{row.competitor}: </span>
        <strong>{row.title}</strong>
      </span>
      {row.tag === "Sent" && <span className="a2-tag cyan">Sent</span>}
      {row.tag === "Pricing mention" && (
        <span className="a2-tag hold"><Icon d={icons.flag} small />Pricing mention</span>
      )}
    </div>
  );
}

function DigestBar() {
  return (
    <footer className="a2-digest-bar" aria-label="Week 50 digest">
      <span className="a2-digest-icon" aria-hidden="true"><Icon d={icons.send} /></span>
      <div>
        <b>Week 50 digest</b>
        <small>6 insights ready · 3 new this week</small>
      </div>
      <div className="a2-digest-actions">
        <button type="button" className="a2-btn ghost-dark"><Icon d={icons.sliders} small />Personalise selection</button>
        <button type="button" className="a2-btn white">Review and send digest →</button>
      </div>
    </footer>
  );
}

function Table({ children }: { children: ReactNode }) {
  return <section className="a2-table-card" aria-label="Insights list">{children}</section>;
}

/* 01: default list */
function DefaultList({ selectedId }: { selectedId?: string }) {
  const groups: [string, string, InsightRowData[]][] = [
    ["This week", "5 insights · most urgent first", INSIGHTS.filter((r) => r.group === "week")],
    ["Keep watching", "1 insight · low urgency, for awareness", INSIGHTS.filter((r) => r.group === "watching")],
  ];
  return (
    <Table>
      <div className="a2-thead"><span>INSIGHT</span><span>URGENCY</span><span>STRENGTH OF EVIDENCE</span><span /></div>
      {groups.map(([name, note, rows]) => (
        <div key={name}>
          <div className="a2-group-bar"><b>{name}</b><span>{note}</span></div>
          {rows.map((row) => (
            <div key={row.id} className={`a2-row${row.held ? " held" : ""}${selectedId === row.id ? " selected" : ""}`}>
              <div>
                <RowTitle row={row} />
                <p className="a2-row-sub">{row.category} · {row.markets}</p>
              </div>
              <UrgencyLabel urgency={row.urgency} />
              <div className="a2-str"><b>{row.strength}</b><small>{row.signalsText}</small></div>
              <button type="button" className={`a2-btn sm ${row.actionLabel === "Review" ? "review" : "outline"}`}>{row.actionLabel}</button>
            </div>
          ))}
        </div>
      ))}
    </Table>
  );
}

/* 02: tick boxes for the digest */
function SelectList({ picked, toggle }: { picked: Set<string>; toggle: (id: string) => void }) {
  const groups: [string, string, InsightRowData[]][] = [
    ["This week", "5 insights · most urgent first", INSIGHTS.filter((r) => r.group === "week")],
    ["Keep watching", "1 insight · low urgency, for awareness", INSIGHTS.filter((r) => r.group === "watching")],
  ];
  return (
    <Table>
      <div className="a2-thead check"><span /><span>INSIGHT</span><span>URGENCY</span><span>STRENGTH OF EVIDENCE</span><span /></div>
      {groups.map(([name, note, rows]) => (
        <div key={name}>
          <div className="a2-group-bar"><b>{name}</b><span>{note}</span></div>
          {rows.map((row) => {
            const on = picked.has(row.id);
            return (
              <div key={row.id} className={`a2-row check${row.held ? " held" : ""}${on ? " picked" : ""}`}>
                <input
                  type="checkbox"
                  className="a2-check"
                  checked={on}
                  disabled={row.held}
                  onChange={() => toggle(row.id)}
                  aria-label={`Include ${row.competitor}: ${row.title}`}
                />
                <div>
                  <RowTitle row={row} />
                  <p className="a2-row-sub">{row.category} · {row.markets}</p>
                </div>
                <UrgencyLabel urgency={row.urgency} />
                <div className="a2-str"><b>{row.strength}</b><small>{row.signalsText}</small></div>
                <button type="button" className={`a2-btn sm ${row.actionLabel === "Review" ? "review" : "outline"}`}>{row.actionLabel}</button>
              </div>
            );
          })}
        </div>
      ))}
    </Table>
  );
}

/* 03: only the high urgency rows */
function UrgentList() {
  const rows = INSIGHTS.filter((r) => r.urgency === "High");
  return (
    <Table>
      <div className="a2-thead"><span>INSIGHT</span><span>URGENCY</span><span>STRENGTH OF EVIDENCE</span><span /></div>
      <div className="a2-group-bar"><b>Urgent</b><span>2 insights · high urgency, need a decision today</span></div>
      {rows.map((row) => (
        <div key={row.id} className="a2-row urgent">
          <div>
            <RowTitle row={row} />
            <p className="a2-row-sub">{row.category} · {row.markets}</p>
            <p className="a2-why-now"><b>Why now:</b> {WHY_NOW[row.id]}</p>
          </div>
          <UrgencyLabel urgency={row.urgency} />
          <div className="a2-str"><b>{row.strength}</b><small>{row.signalsText}</small></div>
          <div className="a2-row-acts">
            <button type="button" className="a2-btn sm primary">View</button>
            <button type="button" className="a2-btn sm outline"><Icon d={icons.send} small />Send now</button>
          </div>
        </div>
      ))}
    </Table>
  );
}

/* 04: compact list beside a small preview */
function CompactList({ selectedId }: { selectedId: string }) {
  const groups: [string, string, InsightRowData[]][] = [
    ["This week", "5 insights · most urgent first", INSIGHTS.filter((r) => r.group === "week")],
    ["Keep watching", "1 insight · low urgency", INSIGHTS.filter((r) => r.group === "watching")],
  ];
  return (
    <section className="a2-table-card compact" aria-label="Insights list">
      {groups.map(([name, note, rows]) => (
        <div key={name}>
          <div className="a2-group-bar"><b>{name}</b><span>{note}</span></div>
          {rows.map((row) => (
            <button key={row.id} type="button" className={`a2-crow${row.held ? " held" : ""}${selectedId === row.id ? " selected" : ""}`}>
              <span className="a2-row-title">
                <span><span className="a2-row-comp">{row.competitor}: </span><strong>{row.title}</strong></span>
              </span>
              <span className="a2-crow-meta">
                <UrgencyLabel urgency={row.urgency} />
                <span><b>{row.strength}</b> · {row.signalsText.split(" · ")[0]}</span>
                <span>{row.markets}</span>
                {NEW_IDS.includes(row.id) && <span className="a2-tag cyan">New</span>}
                {row.tag === "Sent" && <span className="a2-tag cyan">Sent</span>}
                {row.tag === "Pricing mention" && <span className="a2-tag hold"><Icon d={icons.flag} small />Pricing mention</span>}
              </span>
            </button>
          ))}
        </div>
      ))}
    </section>
  );
}

function DotRow({ label, n, ring }: { label: string; n: number; ring?: boolean }) {
  return (
    <div className="a2-dotrow">
      <span>{label}</span>
      <span className="a2-dots">{Array.from({ length: n }, (_, i) => <i key={i} className={ring ? "ring" : ""} />)}</span>
      <b>{n}</b>
    </div>
  );
}

function Preview({ onClose }: { onClose: () => void }) {
  return (
    <aside className="a2-preview" aria-label="Insight preview">
      <div className="a2-preview-top">
        <span className="a2-tag market">Supply &amp; availability</span>
        <span className="a2-tag market">Olympus</span>
        <span className="a2-tag cyan">New</span>
        <span className="a2-flex" />
        <button type="button" className="a2-xbtn" aria-label="Close preview" onClick={onClose}><Icon d={icons.close} small /></button>
      </div>
      <h3>Olympus can't supply biopsy forceps and snares in Italy, Spain and France</h3>
      <dl className="a2-preview-facts">
        <dt>Urgency</dt><dd><UrgencyLabel urgency="High" /></dd>
        <dt>Strength</dt><dd className="with-rings"><StrengthRings size={22} onDark={false} /><b>Strong</b></dd>
        <dt>Spread</dt><dd><b>3 markets</b><small>Italy, Spain, France</small></dd>
      </dl>
      <p className="a2-preview-h">14 signals behind it</p>
      <DotRow label="Italy" n={6} />
      <DotRow label="Spain" n={3} />
      <DotRow label="Online" n={5} ring />
      <button type="button" className="a2-btn primary wide" style={{ marginTop: 18 }}>Open insight card →</button>
      <p className="a2-preview-note">The signals, how the picture formed, history and sending are in the card.</p>
    </aside>
  );
}

export function LandingContent({ mode = "default", selectedId }: { mode?: LandingMode; selectedId?: string }) {
  const [picked, setPicked] = useState<Set<string>>(new Set(["olympus-backorder", "cook-eol", "microtech-evt", "steris-510k"]));
  const [previewOpen, setPreviewOpen] = useState(true);
  const toggle = (id: string) =>
    setPicked((p) => {
      const n = new Set(p);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  const selectable = INSIGHTS.filter((r) => !r.held).map((r) => r.id);
  const pickedNames = INSIGHTS.filter((r) => picked.has(r.id)).map((r) => SHORT[r.id] ?? `${r.competitor} ${r.category.toLowerCase()}`);

  return (
    <AppShell active="library">
      <Header mode={mode} />
      <main className="a2-body">
        {(mode === "default" || mode === "split") && <Filters />}

        {mode === "select" && (
          <div className="a2-banner info">
            <b>Choose the insights for the Week 50 digest</b>
            <span>Tick the ones to include. The pricing insight can be added once it has been reviewed.</span>
            <span className="a2-flex" />
            <button type="button" className="a2-link" onClick={() => setPicked(new Set(selectable))}>Select all</button>
            <button type="button" className="a2-link" onClick={() => setPicked(new Set())}>Clear</button>
          </div>
        )}

        {mode === "urgent" && (
          <div className="a2-banner urgent">
            <b>Showing the 2 urgent insights</b>
            <span>High urgency and not yet sent. The other 4 are hidden.</span>
            <span className="a2-flex" />
            <button type="button" className="a2-btn sm outline">Show all 6 insights</button>
          </div>
        )}

        {mode === "default" && <DefaultList selectedId={selectedId} />}
        {mode === "select" && <SelectList picked={picked} toggle={toggle} />}
        {mode === "urgent" && <UrgentList />}
        {mode === "split" && (
          <div className={`a2-split${previewOpen ? "" : " full"}`}>
            <CompactList selectedId="olympus-backorder" />
            {previewOpen && <Preview onClose={() => setPreviewOpen(false)} />}
          </div>
        )}

        {mode === "select" ? (
          <footer className="a2-digest-bar" aria-label="Digest selection">
            <span className="a2-sel-count">{picked.size}</span>
            <div>
              <b>of 6 insights selected</b>
              <small>{pickedNames.join(" · ") || "Nothing selected yet"}</small>
            </div>
            <div className="a2-digest-actions">
              <button type="button" className="a2-btn ghost-dark">Cancel</button>
              <button type="button" className="a2-btn white" disabled={picked.size === 0}>Review and send digest ({picked.size}) →</button>
            </div>
          </footer>
        ) : (
          <DigestBar />
        )}
      </main>
    </AppShell>
  );
}
