import { useMemo, useState, type ReactNode } from "react";
import { useLocation, useSearch } from "wouter";
import { Icon, icons, UrgencyLabel } from "@/a2/_shared/Shell";
import { useMarketInsights, useStore, type Insight } from "@/store/store";
import { CONTENT, MARKETS, SHORT, WHY_NOW } from "@/store/content";
import { HeaderTools, Modal, marketLabel, useOutside, type Opt } from "./Shell";
import { ExportDialog } from "./ExportDialog";

type TabId = "all" | "new" | "hold" | "sent";

function Header({ urgentMode, urgent, fresh }: { urgentMode: boolean; urgent: number; fresh: number }) {
  const [, nav] = useLocation();
  return (
    <section className="a2-dark-header" aria-label="Insights Library summary">
      <HeaderTools />
      <p className="a2-eyebrow">INSIGHTS LIBRARY</p>
      <h1>All Insights</h1>
      <p className="a2-header-sub">
        Field reports and online research on the same topic are linked into one insight, then ranked by how urgent it is and how strong the evidence is.
      </p>
      <div className="a2-summary-strip">
        <div className="a2-summary-ai ci-no-ai-line">
          <span className="a2-ai-chip">AI summary</span>
          <p>Two competitors have supply problems we can act on, and Micro-Tech has launched against Endo-SPONGE.</p>
        </div>
        <div className={`a2-kpi urgent ci-kpi-toggle${urgentMode ? " on" : ""}`} role="button" tabIndex={0} aria-pressed={urgentMode}
          onClick={() => nav(urgentMode ? "/insights" : "/insights?view=urgent")}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); nav(urgentMode ? "/insights" : "/insights?view=urgent"); } }}
          data-testid="kpi-urgent">
          <b data-testid="text-urgent-count">{urgent}</b>
          {urgentMode ? (
            <span className="a2-kpi-link" data-testid="button-hide-urgent">Close urgent view ×</span>
          ) : (
            <span className="a2-kpi-link" data-testid="button-review-urgent">Review urgent →</span>
          )}
        </div>
        <div className="a2-kpi new"><b>{fresh}</b><span>new</span></div>
        <div className="a2-kpi"><b>1</b><span>sent in the 2 Dec digest</span></div>
      </div>
    </section>
  );
}

function RowTitle({ row }: { row: Insight }) {
  return (
    <div className="a2-row-title">
      <span><span className="a2-row-comp">{row.competitor}: </span><strong>{row.title}</strong></span>
      {row.status === "sent" && <span className="a2-tag cyan">{row.sentToday ? "Sent today" : "Sent"}</span>}
      {row.held && <span className="a2-tag hold"><Icon d={icons.flag} small />Pricing mention</span>}
    </div>
  );
}

function Table({ children, compact }: { children: ReactNode; compact?: boolean }) {
  return <section className={`a2-table-card${compact ? " compact" : ""}`} aria-label="Insights list">{children}</section>;
}

function Empty({ onReset }: { onReset: () => void }) {
  return (
    <div className="ci-empty">
      <b>No insights match these filters</b>
      <p>Try another tab, competitor or country, or check a different market in the top bar.</p>
      <button type="button" className="a2-btn sm outline" onClick={onReset} data-testid="button-reset-filters">Clear filters</button>
    </div>
  );
}

function groupsOf(rows: Insight[], compact = false): [string, string, Insight[]][] {
  const week = rows.filter((r) => r.group === "week");
  const watch = rows.filter((r) => r.group === "watching");
  const out: [string, string, Insight[]][] = [];
  if (week.length) out.push(["This week", `${week.length} ${week.length === 1 ? "insight" : "insights"}`, week]);
  if (watch.length) out.push(["Keep watching", `${watch.length} ${watch.length === 1 ? "insight" : "insights"} · low urgency${compact ? "" : ", for awareness"}`, watch]);
  return out;
}

function DigestBar() {
  const { digest } = useStore();
  const all = useStore().insights;
  const [, nav] = useLocation();
  const fresh = all.filter((i) => i.status === "new").length;
  if (digest.scheduled) {
    return (
      <footer className="a2-digest-bar" aria-label="Week 50 digest">
        <span className="a2-digest-icon" aria-hidden="true"><Icon d={icons.check} /></span>
        <div>
          <b>Week 50 digest scheduled</b>
          <small>Goes out {digest.when.replace(" · ", " at ")} · {digest.selection.length} insights · 52 recipients</small>
        </div>
        <div className="a2-digest-actions">
          <button type="button" className="a2-btn white" onClick={() => nav("/digest/scheduled")} data-testid="button-view-digest">View digest →</button>
        </div>
      </footer>
    );
  }
  return (
    <footer className="a2-digest-bar" aria-label="Week 50 digest">
      <span className="a2-digest-icon" aria-hidden="true"><Icon d={icons.send} /></span>
      <div><b>Week 50 digest</b><small>6 insights ready · {fresh} new this week</small></div>
      <div className="a2-digest-actions">
        <button type="button" className="a2-btn ghost-dark" onClick={() => nav("/insights?view=select")} data-testid="button-personalise"><Icon d={icons.sliders} small />Personalise selection</button>
        <button type="button" className="a2-btn white" onClick={() => nav("/digest")} data-testid="button-review-digest">Review and send digest →</button>
      </div>
    </footer>
  );
}

interface FilterGroup { key: string; title: string; value: string; onChange: (v: string) => void; options: Opt[] }

/* One "Filters" button that holds the competitor, country, franchise, urgency and strength filters. */
function FiltersButton({ groups }: { groups: FilterGroup[] }) {
  const [open, setOpen] = useState(false);
  const ref = useOutside(open, () => setOpen(false));
  const active = groups.filter((g) => g.value).length;
  return (
    <div className="ci-dd-wrap" ref={ref}>
      <button type="button" className={`a2-dd${active ? " on" : ""}`} onClick={() => setOpen((o) => !o)} aria-expanded={open} data-testid="button-filters">
        <Icon d={icons.sliders} small />Filters
      </button>
      {open && (
        <div className="ci-menu ci-filter-pop" role="dialog" aria-label="Filters">
          {groups.map((g) => (
            <div key={g.key} className="ci-filter-group">
              <p className="ci-menu-h">{g.title}</p>
              <div className="ci-filter-chips">
                <button type="button" className={!g.value ? "on" : ""} onClick={() => g.onChange("")} data-testid={`filter-${g.key}-all`}>All</button>
                {g.options.map((o) => (
                  <button key={o.value} type="button" className={g.value === o.value ? "on" : ""} onClick={() => g.onChange(g.value === o.value ? "" : o.value)} data-testid={`filter-${g.key}-${o.value}`}>
                    {o.label}
                  </button>
                ))}
              </div>
            </div>
          ))}
          <div className="ci-filter-foot">
            <button type="button" className="a2-link plain" disabled={!active} onClick={() => groups.forEach((g) => g.onChange(""))} data-testid="button-clear-filters">Clear all</button>
            <button type="button" className="a2-btn sm primary" onClick={() => setOpen(false)} data-testid="button-done-filters">Done</button>
          </div>
        </div>
      )}
    </div>
  );
}

/* Strength of evidence in the list: three bars (1 = weak, 3 = strong) and the label. */
export function StrengthCell({ strength }: { strength: string }) {
  const level = strength === "Strong" ? 3 : strength === "Moderate" ? 2 : 1;
  return (
    <div className="a2-str ci-str">
      <svg width="16" height="16" viewBox="0 0 18 18" aria-hidden="true">
        {[0, 1, 2].map((i) => (
          <rect key={i} x={1 + i * 6} y={12 - i * 5} width="4" height={6 + i * 5} rx="1" fill="#14487E" opacity={i < level ? 1 : 0.2} />
        ))}
      </svg>
      <b>{strength}</b>
    </div>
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

function Preview({ row, onClose }: { row: Insight; onClose: () => void }) {
  const [, nav] = useLocation();
  const c = CONTENT[row.id];
  const spread = c.metrics[2];
  return (
    <aside className="a2-preview ci-xfade" key={row.id} aria-label="Insight preview">
      <div className="a2-preview-top">
        <span className="a2-tag market">{row.category}</span>
        <span className="a2-tag market">{row.competitor}</span>
        {row.status === "new" && <span className="a2-tag cyan">New</span>}
        {row.status === "sent" && <span className="a2-tag cyan">Sent</span>}
        <span className="a2-flex" />
        <button type="button" className="a2-xbtn" aria-label="Close preview" onClick={onClose} data-testid="button-close-preview"><Icon d={icons.close} small /></button>
      </div>
      <h3>{row.cardTitle}</h3>
      <dl className="a2-preview-facts">
        <dt>Urgency</dt><dd><UrgencyLabel urgency={row.urgency} /></dd>
        <dt>Strength</dt><dd><StrengthCell strength={row.strength} /></dd>
        <dt>Spread</dt><dd><b>{spread.value}</b><small>{spread.note}</small></dd>
      </dl>
      <p className="a2-preview-h">{row.signalsText.split(" · ")[0]} behind it</p>
      {c.lanes.map((l) => <DotRow key={l.label} label={l.label} n={l.days.length} ring={l.kind === "online"} />)}
      <button type="button" className="a2-btn primary wide" style={{ marginTop: 18 }} onClick={() => nav(`/insights/${row.id}`)} data-testid="button-open-card">Open insight card →</button>
      <p className="a2-preview-note">The signals, how the picture formed and sending are in the card.</p>
    </aside>
  );
}

export function LibraryContent({ selectedId }: { selectedId?: string }) {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const isRsm = useStore().role === "rsm";
  const rawView = params.get("view") ?? "default";
  const view = isRsm && rawView === "select" ? "default" : rawView;
  const previewId = params.get("preview");
  const [, nav] = useLocation();
  const store = useStore();
  const all = useMarketInsights();
  const [tab, setTab] = useState<TabId>(() => (["all", "new", "hold", "sent"].includes(params.get("tab") ?? "") ? params.get("tab") as TabId : "all"));
  const [comp, setComp] = useState(() => params.get("competitor") ?? "");
  const [country, setCountry] = useState(() => params.get("country") ?? "");
  const [fr, setFr] = useState(() => params.get("franchise") ?? "");
  const [urg, setUrg] = useState(() => params.get("urgency") ?? "");
  const [str, setStr] = useState(() => params.get("strength") ?? "");
  const [exporting, setExporting] = useState(false);
  const [picked, setPicked] = useState<Set<string>>(() => new Set(store.digest.selection));

  const byDropdowns = useMemo(
    () => all.filter((i) => (!comp || i.competitor === comp) && (!country || i.markets.split(", ").includes(country)) && (!fr || i.franchise === fr) && (!urg || i.urgency === urg) && (!str || i.strength === str)),
    [all, comp, country, fr, urg, str],
  );
  const tabFilter = (t: TabId) => (i: Insight) =>
    t === "all" ? true : t === "new" ? i.status === "new" : t === "hold" ? !!i.held : i.status === "sent";
  const rows = byDropdowns.filter(tabFilter(tab));
  const urgentRows = all.filter((i) => i.urgency === "High" && i.status !== "sent");
  const freshCount = all.filter((i) => i.status === "new").length;
  const reset = () => { setTab("all"); setComp(""); setCountry(""); setFr(""); setUrg(""); setStr(""); };

  const open = (id: string) => nav(`/insights/${id}`);
  const preview = (id: string) => nav(`/insights?view=split&preview=${id}`);
  const competitors = Array.from(new Set(store.insights.map((i) => i.competitor)));
  const franchises = Array.from(new Set(store.insights.map((i) => i.franchise)));
  const tabs: [TabId, string][] = isRsm
    ? [["all", "All"], ["new", "New"], ["sent", "Sent"]]
    : [["all", "All"], ["new", "New"], ["hold", "Compliance hold"], ["sent", "Sent"]];

  const toggle = (id: string) => setPicked((p) => { const n = new Set(p); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const selectable = store.insights.filter((r) => !r.held).map((r) => r.id);
  const pickedOrdered = store.insights.filter((r) => picked.has(r.id));

  const filters = (
    <div className="a2-filters">
      <div className="a2-seg" role="tablist" aria-label="Filter insights">
        {tabs.map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? "active" : ""} onClick={() => setTab(id)} data-testid={`tab-${id}`}>
            {label} <em>{byDropdowns.filter(tabFilter(id)).length}</em>
          </button>
        ))}
      </div>
        <FiltersButton
          groups={[
            { key: "competitor", title: "Competitor", value: comp, onChange: setComp,
              options: competitors.map((c) => ({ value: c, label: c, count: all.filter((i) => i.competitor === c).length })) },
            { key: "country", title: "Country", value: country, onChange: setCountry,
              options: MARKETS.map(([c, n]) => ({ value: c, label: n, count: all.filter((i) => i.markets.split(", ").includes(c)).length })).filter((o) => o.count > 0) },
            { key: "franchise", title: "Franchise", value: fr, onChange: setFr,
              options: franchises.map((c) => ({ value: c, label: c, count: all.filter((i) => i.franchise === c).length })) },
            { key: "urgency", title: "Urgency", value: urg, onChange: setUrg,
              options: ["High", "Medium", "Low"].map((u) => ({ value: u, label: u, count: all.filter((i) => i.urgency === u).length })) },
            { key: "strength", title: "Strength of evidence", value: str, onChange: setStr,
              options: ["Strong", "Moderate", "Weak"].map((v) => ({ value: v, label: v, count: all.filter((i) => i.strength === v).length })) },
          ]}
        />
      <span className="a2-flex" />
      <div className="a2-dropdowns">
        <span className="ci-view-label">View</span>
        <div className="ci-view-toggle" aria-label="Layout">
          <button type="button" className={view !== "split" ? "active" : ""} aria-label="List view" onClick={() => nav("/insights")} data-testid="button-view-list"><Icon d={icons.library} small /></button>
          <button type="button" className={view === "split" ? "active" : ""} aria-label="Split view" onClick={() => preview(previewId ?? rows[0]?.id ?? "olympus-backorder")} data-testid="button-view-split"><Icon d={icons.landscape} small /></button>
        </div>
        <button type="button" className="a2-dd ci-export-btn" onClick={() => setExporting(true)} data-testid="button-export">
          <Icon d="M12 4v11M7 10l5 5 5-5M5 20h14" small />Export
        </button>
      </div>
    </div>
  );

  const tabNames: Record<TabId, string> = { all: "Overview", new: "New", hold: "Compliance hold", sent: "Sent" };
  const exportChips = [
    tabNames[tab],
    ...(comp ? [`Competitor: ${comp}`] : []),
    ...(country ? [`Country: ${marketLabel(country)}`] : ["All EMEA"]),
    ...(fr ? [`Franchise: ${fr}`] : []),
    ...(urg ? [`Urgency: ${urg}`] : []),
    ...(str ? [`Strength: ${str}`] : []),
  ];
  const exportLink = (() => {
    const q = new URLSearchParams();
    if (tab !== "all") q.set("tab", tab);
    if (comp) q.set("competitor", comp);
    if (country) q.set("country", country);
    if (fr) q.set("franchise", fr);
    if (urg) q.set("urgency", urg);
    if (str) q.set("strength", str);
    const qs = q.toString();
    return `${window.location.origin}${import.meta.env.BASE_URL}insights${qs ? `?${qs}` : ""}`;
  })();

  const thead = <div className="a2-thead"><span>INSIGHT</span><span>URGENCY</span><span>STRENGTH OF EVIDENCE</span><span /></div>;

  let list: ReactNode;
  if (view === "urgent") {
    list = (
      <Table>
        {thead}
        <div className="a2-group-bar"><b>Urgent</b><span>{urgentRows.length} insights · high urgency, need a decision today</span></div>
        {urgentRows.length === 0 && <div className="ci-empty"><b>Nothing urgent left</b><p>Every high-urgency insight has been sent.</p></div>}
        {urgentRows.map((row) => (
          <div key={row.id} className="a2-row urgent ci-row-anim ci-row-static" data-testid={`row-${row.id}`}>
            <div>
              <RowTitle row={row} />
              <p className="a2-row-sub">{row.category} · {row.markets}</p>
              {WHY_NOW[row.id] && <p className="a2-why-now"><b>Why now:</b> {WHY_NOW[row.id]}</p>}
            </div>
            <UrgencyLabel urgency={row.urgency} />
            <StrengthCell strength={row.strength} />
            <div className="a2-row-acts" onClick={(e) => e.stopPropagation()}>
              <button type="button" className="a2-btn sm primary" onClick={() => open(row.id)} data-testid={`button-view-${row.id}`}>View</button>
              {!isRsm && <button type="button" className="a2-btn sm outline" onClick={() => nav(`/insights/${row.id}?send=1`)} data-testid={`button-send-${row.id}`}><Icon d={icons.send} small />Send now</button>}
            </div>
          </div>
        ))}
      </Table>
    );
  } else if (view === "select") {
    list = (
      <Table>
        <div className="a2-thead check"><span /><span>INSIGHT</span><span>URGENCY</span><span>STRENGTH OF EVIDENCE</span><span /></div>
        {groupsOf(store.insights).map(([name, note, grp]) => (
          <div key={name}>
            <div className="a2-group-bar"><b>{name}</b><span>{note}</span></div>
            {grp.map((row) => {
              const on = picked.has(row.id);
              return (
                <div key={row.id} className={`a2-row check${row.held ? " held" : ""}${on ? " picked" : ""}`} onClick={() => !row.held && toggle(row.id)} data-testid={`row-${row.id}`}>
                  <input type="checkbox" className="a2-check" checked={on} disabled={row.held} onChange={() => toggle(row.id)} onClick={(e) => e.stopPropagation()}
                    aria-label={`Include ${row.competitor}: ${row.title}`} data-testid={`check-${row.id}`} />
                  <div><RowTitle row={row} /><p className="a2-row-sub">{row.category} · {row.markets}</p></div>
                  <UrgencyLabel urgency={row.urgency} />
                  <StrengthCell strength={row.strength} />
                  <button type="button" className={`a2-btn sm ${row.held ? "review" : "outline"}`} onClick={(e) => { e.stopPropagation(); open(row.id); }}>{row.held ? "Review" : "View"}</button>
                </div>
              );
            })}
          </div>
        ))}
      </Table>
    );
  } else if (view === "split") {
    const pv = store.insights.find((i) => i.id === previewId);
    list = (
      <div className={`a2-split${pv ? "" : " full"}`}>
        <Table compact>
          {rows.length === 0 && <Empty onReset={reset} />}
          {groupsOf(rows, true).map(([name, note, grp]) => (
            <div key={name}>
              <div className="a2-group-bar"><b>{name}</b><span>{note}</span></div>
              {grp.map((row) => (
                <button key={row.id} type="button" className={`a2-crow ci-row-anim${row.held ? " held" : ""}${previewId === row.id ? " selected" : ""}`}
                  onClick={() => (previewId === row.id ? nav("/insights") : preview(row.id))} onDoubleClick={() => open(row.id)} data-testid={`row-${row.id}`}>
                  <span className="a2-row-title"><span><span className="a2-row-comp">{row.competitor}: </span><strong>{row.title}</strong></span></span>
                  <span className="a2-crow-meta">
                    <UrgencyLabel urgency={row.urgency} />
                    <span><b>{row.strength}</b> · {row.signalsText.split(" · ")[0]}</span>
                    <span>{row.markets}</span>
                    {row.status === "new" && <span className="a2-tag cyan">New</span>}
                    {row.status === "sent" && <span className="a2-tag cyan">Sent</span>}
                    {row.held && <span className="a2-tag hold"><Icon d={icons.flag} small />Pricing mention</span>}
                  </span>
                </button>
              ))}
            </div>
          ))}
        </Table>
        {pv && <Preview row={pv} onClose={() => nav("/insights?view=split")} />}
      </div>
    );
  } else {
    list = (
      <Table>
        {thead}
        {rows.length === 0 && <Empty onReset={reset} />}
        {groupsOf(rows).map(([name, note, grp]) => (
          <div key={name}>
            <div className="a2-group-bar"><b>{name}</b><span>{note}</span></div>
            {grp.map((row) => (
              <div key={row.id} className={`a2-row ci-row-anim ci-row-static${row.held ? " held" : ""}${selectedId === row.id ? " selected" : ""}`}
                data-testid={`row-${row.id}`}>
                <div><RowTitle row={row} /><p className="a2-row-sub">{row.category} · {row.markets}</p></div>
                <UrgencyLabel urgency={row.urgency} />
                <StrengthCell strength={row.strength} />
                <button type="button" className={`a2-btn sm ${row.held ? "review" : "outline"}`} onClick={(e) => { e.stopPropagation(); open(row.id); }} data-testid={`button-open-${row.id}`}>
                  {row.held ? "Review" : "View"}
                </button>
              </div>
            ))}
          </div>
        ))}
      </Table>
    );
  }

  return (
    <>
      <Header urgentMode={view === "urgent"} urgent={urgentRows.length} fresh={freshCount} />
      <main className="a2-body">
        {(view === "default" || view === "split") && filters}
        {exporting && (
          <ExportDialog
            scope={{ chips: exportChips, rows }}
            link={exportLink}
            onClose={() => setExporting(false)}
            onChangeFilters={() => setExporting(false)}
          />
        )}
        {view === "select" && (
          <div className="a2-banner info">
            <b>Choose the insights for the Week 50 digest</b>
            <span>Tick the ones to include. The pricing insight can be added once it has been reviewed.</span>
            <span className="a2-flex" />
            <button type="button" className="a2-link" onClick={() => setPicked(new Set(selectable))} data-testid="button-select-all">Select all</button>
            <button type="button" className="a2-link" onClick={() => setPicked(new Set())} data-testid="button-clear">Clear</button>
          </div>
        )}
        {view === "urgent" && (
          <div className="a2-banner urgent">
            <b>Showing the {urgentRows.length} urgent insights</b>
            <span>High urgency and not yet sent. The other {store.insights.length - urgentRows.length} are hidden.</span>
            <span className="a2-flex" />
            <button type="button" className="a2-btn sm outline" onClick={() => nav("/insights")} data-testid="button-show-all">Show all {store.insights.length} insights</button>
          </div>
        )}
        {list}
        {view === "select" ? (
          <footer className="a2-digest-bar" aria-label="Digest selection">
            <span className="a2-sel-count" data-testid="text-selected-count">{picked.size}</span>
            <div>
              <b>of {store.insights.length} insights selected</b>
              <small>{pickedOrdered.map((r) => SHORT[r.id]).join(" · ") || "Nothing selected yet"}</small>
            </div>
            <div className="a2-digest-actions">
              <button type="button" className="a2-btn ghost-dark" onClick={() => nav("/insights")} data-testid="button-cancel-select">Cancel</button>
              <button type="button" className="a2-btn white" disabled={picked.size === 0} data-testid="button-review-send"
                onClick={() => { store.setSelection(pickedOrdered.map((r) => r.id)); nav("/digest"); }}>
                Review and send digest ({picked.size}) →
              </button>
            </div>
          </footer>
        ) : isRsm ? null : (
          <DigestBar />
        )}
      </main>
    </>
  );
}
