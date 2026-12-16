import { useState } from "react";
import { useLocation, useSearch } from "wouter";
import { Icon, icons, UrgencyLabel } from "@/a2/_shared/Shell";
import { URGENCY_RANK, useStore } from "@/store/store";
import { Dropdown } from "./Shell";
import { StrengthCell } from "./Library";
import { ExportDialog } from "./ExportDialog";
import { COUNTRY_NAMES, countryName, DEFAULT_SEL, inSelection, matchesDashFilter, readDashFilter, ROWS, type DashRow, type DashSel } from "./dashData";

/* Regional sales manager (Italy · ETM) dashboard. Layout, wording and numbers follow wireframe A2 · 7 (settled layout).
   Every insight opens a card. Hovering a bar's number lists the insights behind it. */

const uniq = (xs: string[]) => Array.from(new Set(xs));

function tally(rows: DashRow[], key: (r: DashRow) => string): [string, DashRow[]][] {
  const m = new Map<string, DashRow[]>();
  rows.forEach((r) => m.set(key(r), [...(m.get(key(r)) ?? []), r]));
  return Array.from(m.entries()).sort((a, b) => b[1].length - a[1].length);
}

function Bars({ title, rows, tone, scope, onOpen }: { title: string; rows: [string, DashRow[]][]; tone: "navy" | "cyan" | "purple"; scope: string; onOpen: (id: string) => void }) {
  const max = Math.max(1, ...rows.map(([, g]) => g.length));
  return (
    <section className="ci-dash-card" aria-label={title}>
      <h3>{title}</h3>
      <small>{scope}</small>
      <div className="ci-dash-bars">
        {rows.length === 0 && <span className="ci-dash-count">No insights for this selection</span>}
        {rows.slice(0, 4).map(([label, g]) => (
          <div key={label} className="ci-dash-bar">
            <span>{label}</span>
            <span className="ci-dash-track"><i className={tone} style={{ width: `${(g.length / max) * 100}%` }} /></span>
            <span className="ci-dash-num">
              <button type="button" aria-label={`${g.length} insights: ${label}`} data-testid={`bar-num-${label}`}>{g.length}</button>
              <span className="ci-dash-pop" role="menu" aria-label={label}>
                <span className="ci-dash-pop-h">{label} · {g.length} {g.length === 1 ? "insight" : "insights"}</span>
                {g.map((r) => (
                  <button key={r.id} type="button" role="menuitem" onClick={() => onOpen(r.id)} data-testid={`bar-open-${r.id}`}>
                    <i className={`u-${r.urgency.toLowerCase()}`} /><span><b>{r.competitor}:</b> {r.title}</span>
                  </button>
                ))}
              </span>
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}

const PAGE = 6;

/* Sort orders for the dashboard table. "Priority" is the order the CI team set. */
type DashSort = "priority" | "urgency" | "strength" | "competitor";
const STRENGTH_RANK: Record<string, number> = { Strong: 0, Moderate: 1, Weak: 2 };
const byRows = (a: DashRow, b: DashRow) => ROWS.indexOf(a) - ROWS.indexOf(b);
const DASH_SORTS: Record<DashSort, (a: DashRow, b: DashRow) => number> = {
  priority: (a, b) => URGENCY_RANK[a.urgency] - URGENCY_RANK[b.urgency] || byRows(a, b),
  urgency: (a, b) => URGENCY_RANK[a.urgency] - URGENCY_RANK[b.urgency] || (STRENGTH_RANK[a.strength] ?? 3) - (STRENGTH_RANK[b.strength] ?? 3) || byRows(a, b),
  strength: (a, b) => (STRENGTH_RANK[a.strength] ?? 3) - (STRENGTH_RANK[b.strength] ?? 3) || URGENCY_RANK[a.urgency] - URGENCY_RANK[b.urgency] || byRows(a, b),
  competitor: (a, b) => a.competitor.localeCompare(b.competitor) || byRows(a, b),
};
const DASH_SORT_OPTIONS: { value: DashSort; label: string }[] = [
  { value: "priority", label: "Priority" },
  { value: "urgency", label: "Urgency, high first" },
  { value: "strength", label: "Strength, strongest first" },
  { value: "competitor", label: "Competitor, A to Z" },
];

export function DashboardContent({ selectedId }: { selectedId?: string }) {
  const [, nav] = useLocation();
  const search = useSearch();
  const { dashSel: sel, setDashSel, insights } = useStore();
  const [q, setQ] = useState("");
  const [more, setMore] = useState(false);
  const [sort, setSort] = useState<DashSort>("priority");
  const [exporting, setExporting] = useState(false);
  const filter = readDashFilter(search);
  const set = (p: Partial<DashSel>) => { setDashSel({ ...sel, ...p }); setMore(false); };
  const picked = ROWS.filter((r) => inSelection(sel, r));
  const t = q.trim().toLowerCase();
  const rows = picked.filter(matchesDashFilter(filter))
    .filter((r) => !t || `${r.competitor} ${r.title} ${r.sub}`.toLowerCase().includes(t))
    .sort(DASH_SORTS[sort]);
  const shown = more || t ? rows : rows.slice(0, PAGE);
  const scope = [sel.fr || "All franchises", sel.country ? countryName(sel.country) : "All countries", sel.comp].filter(Boolean).join(", ");
  const frScope = [sel.country ? countryName(sel.country) : "All countries", "all franchises", sel.comp].filter(Boolean).join(", ");
  const opts = (vals: string[], skip: keyof DashSel, get: (r: DashRow) => string[], name = (v: string) => v) =>
    vals.map((v) => ({ value: v, label: name(v), count: ROWS.filter((r) => inSelection(sel, r, skip) && get(r).includes(v)).length }));
  const title = filter === "new" ? "New insights" : filter === "urgent" ? "Urgent insights" : "All insights";
  const open = (id: string) => nav(`/insights/${id}${search ? `?${search}` : ""}`);
  return (
    <main className="ci-rsm">
      <h1 className="ci-rsm-title">Your Dashboard</h1>
      <div className="ci-dash-filters">
        <span className="ci-dash-show"><Icon d={icons.sliders} small />Show me</span>
        <Dropdown className="a2-dd ci-dash-chip ci-dash-dd" label={<>Franchise: <b>{sel.fr || "All"}</b></>} heading="Franchise" allLabel="All franchises" value={sel.fr} onChange={(v) => set({ fr: v })}
          options={opts(uniq(ROWS.map((r) => r.franchise)), "fr", (r) => [r.franchise])} testId="dropdown-dash-franchise" />
        <Dropdown className="a2-dd ci-dash-chip ci-dash-dd" label={<>Country: <b>{sel.country ? countryName(sel.country) : "All"}</b></>} heading="Country" allLabel="All countries" value={sel.country} onChange={(v) => set({ country: v })}
          options={opts(COUNTRY_NAMES.map(([c]) => c), "country", (r) => r.countries, countryName)} testId="dropdown-dash-country" />
        <Dropdown className="a2-dd ci-dash-chip ci-dash-dd plain" label={<>Competitor: <b>{sel.comp || "All"}</b></>} heading="Competitor" allLabel="All competitors" value={sel.comp} onChange={(v) => set({ comp: v })}
          options={opts(uniq(ROWS.map((r) => r.competitor)), "comp", (r) => [r.competitor])} testId="dropdown-dash-competitor" />
        <Dropdown className="a2-dd ci-dash-chip ci-dash-dd plain" heading="Sort by" value={sort} onChange={(v) => { setSort(v as DashSort); setMore(false); }}
          label={<><Icon d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4" small />Sort: <b>{DASH_SORT_OPTIONS.find((o) => o.value === sort)?.label}</b></>}
          options={DASH_SORT_OPTIONS} testId="dropdown-dash-sort" />
        <span className="a2-flex" />
        <button type="button" className="a2-dd ci-dash-chip" onClick={() => setExporting(true)} data-testid="button-export"><Icon d="M12 4v11M7 10l5 5 5-5M5 20h14" small />Export view</button>
      </div>
      {exporting && (
        <ExportDialog
          scope={{ chips: [sel.fr || "All franchises", sel.country ? countryName(sel.country) : "All countries", sel.comp || "All competitors", title], rows: rows.map((r) => insights.find((i) => i.id === r.id)).filter((i): i is NonNullable<typeof i> => !!i) }}
          link={window.location.href}
          onClose={() => setExporting(false)}
          onChangeFilters={() => setExporting(false)}
        />
      )}

      <div className="ci-rsm-grid">
        <Bars title="Insights by competitor" rows={tally(picked, (r) => r.competitor)} tone="navy" scope={scope} onOpen={open} />
        <Bars title="Insights by theme" rows={tally(picked, (r) => r.theme)} tone="cyan" scope={scope} onOpen={open} />
        <Bars title="Insights by franchise" rows={tally(ROWS.filter((r) => inSelection(sel, r, "fr")), (r) => r.franchise)} tone="purple" scope={frScope} onOpen={open} />
      </div>

      <section className="a2-table-card ci-rsm-table" aria-label={title}>
        <div className="ci-dash-tablehead">
          <h3>{title}</h3>
          <label className="ci-ws-search ci-rsm-search">
            <Icon d={icons.search} small />
            <input type="search" placeholder="Search insights" aria-label="Search insights" value={q} onChange={(e) => setQ(e.target.value)} data-testid="input-dash-search" />
          </label>
        </div>
        <div className="a2-thead"><span>INSIGHTS</span><span>URGENCY</span><span>STRENGTH OF EVIDENCE</span><span /></div>
        {rows.length === 0 && (
          <div className="ci-empty">
            <b>No insights match</b>
            <p>Try another search, franchise, country or competitor.</p>
            <button type="button" className="a2-btn sm outline" onClick={() => { setDashSel(DEFAULT_SEL); setQ(""); }} data-testid="button-dash-reset">Back to ETM, Italy</button>
          </div>
        )}
        {shown.map((r) => (
          <div key={r.id} className={`a2-row ci-row-static${selectedId === r.id ? " selected" : ""}`} data-testid={`row-${r.id}`}>
            <div>
              <div className="a2-row-title"><span><span className="a2-row-comp">{r.competitor}: </span><strong>{r.title}</strong></span></div>
              <p className="a2-row-sub">{r.sub}</p>
            </div>
            <UrgencyLabel urgency={r.urgency} />
            <StrengthCell strength={r.strength} />
            <button type="button" className="a2-btn sm outline" onClick={() => open(r.id)} data-testid={`button-open-${r.id}`}>View</button>
          </div>
        ))}
        {!t && rows.length > PAGE && (
          <button type="button" className="ci-rsm-more" onClick={() => setMore((m) => !m)} data-testid="button-see-more">
            {more ? "Show fewer insights" : `See ${rows.length - PAGE} more ${rows.length - PAGE === 1 ? "insight" : "insights"}`}
            <Icon d={icons.down} small />
          </button>
        )}
      </section>
    </main>
  );
}
