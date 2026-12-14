import { useState } from "react";
import { useLocation } from "wouter";
import type { Urgency } from "@/a2/_shared/data";
import { AiChip, Icon, icons, UrgencyLabel } from "@/a2/_shared/Shell";
import { URGENCY_RANK, useStore } from "@/store/store";
import { MARKETS } from "@/store/content";
import { Dropdown, marketLabel } from "./Shell";

/* Regional sales manager (Italy · ETM) dashboard, opened from the weekly digest email.
   Wording and numbers follow wireframe A2 · 7. Only the first insight opens a card. */

const BY_COMPETITOR: [string, number][] = [["Olympus", 5], ["Micro-Tech", 4], ["Cook Medical", 2], ["STERIS", 1]];
const BY_THEME: [string, number][] = [["Supply and availability", 4], ["Launch", 3], ["Tender activity", 3], ["Training and events", 2]];

interface TopRow { id: string; competitor: string; title: string; sub: string; urgency: Urgency; strength: string; signals: string; opens?: boolean }
const TOP: TopRow[] = [
  { id: "olympus-backorder", competitor: "Olympus", title: "can't supply biopsy forceps and snares", sub: "Supply & availability · IT, ES, FR", urgency: "High", strength: "Strong", signals: "14 signals · 6 from Italy", opens: true },
  { id: "olympus-loan", competitor: "Olympus", title: "offered free loan stock to two Milan accounts", sub: "Account offer · IT", urgency: "High", strength: "Moderate", signals: "3 signals · 2 from Italy" },
  { id: "microtech-evt", competitor: "Micro-Tech", title: "launched an EVT system aimed at Endo-SPONGE", sub: "Product launch · EMEA", urgency: "Medium", strength: "Moderate", signals: "12 signals · 1 from Italy" },
  { id: "microtech-workshop", competitor: "Micro-Tech", title: "ran a clip workshop for Milan endoscopists", sub: "Training and events · IT", urgency: "Medium", strength: "Moderate", signals: "2 signals · 2 from Italy" },
];

function Bars({ title, rows, tone }: { title: string; rows: [string, number][]; tone: "navy" | "cyan" }) {
  const max = Math.max(...rows.map(([, n]) => n));
  return (
    <section className="ci-dash-card" aria-label={title}>
      <h3>{title}</h3>
      <small>Last 4 weeks · ETM, Italy</small>
      <div className="ci-dash-bars">
        {rows.map(([label, n]) => (
          <div key={label} className="ci-dash-bar">
            <span>{label}</span>
            <span className="ci-dash-track"><i className={tone} style={{ width: `${(n / max) * 100}%` }} /></span>
            <b>{n}</b>
          </div>
        ))}
      </div>
    </section>
  );
}

function Chip({ label, value }: { label: string; value: string }) {
  return (
    <span className={`a2-dd ci-dash-chip${value !== "All" ? " on" : ""}`} aria-disabled="true">
      {label}: <b>{value}</b> <Icon d={icons.down} small />
    </span>
  );
}

function DashHeader() {
  return (
      <section className="a2-dark-header" aria-label="Your dashboard summary">
        <div className="ci-head-tools">
          <div className="ci-head-meta">
            <span className="a2-updated"><span className="ci-reviewed-tick" aria-hidden="true"><Icon d={icons.check} small /></span>Reviewed by CI Lead, 8 Dec</span>
            <span className="a2-demo-tag">Illustrative data</span>
          </div>
        </div>
        <p className="a2-eyebrow">WEEK 50 · OPENED FROM THE WEEKLY DIGEST</p>
        <h1>Your Dashboard</h1>
        <p className="a2-header-sub">This week's competitor insights for your selection. Change the franchise, country or competitor to make it yours.</p>
        <div className="a2-summary-strip">
          <div className="a2-summary-ai">
            <AiChip>AI summary · ETM, Italy</AiChip>
            <p>Olympus is the most active competitor and it is on the back foot: three of its five insights are supply problems.</p>
            <small>Micro-Tech is building presence in northern Italy with a clip workshop and an EVT launch.</small>
          </div>
          <div className="a2-kpi urgent"><b>2</b><span>high urgency, both Olympus</span></div>
          <div className="a2-kpi new"><b>5</b><span>new this week</span></div>
          <div className="a2-kpi"><b>7 <small className="ci-kpi-of">of 12</small></b><span>seen in your country</span></div>
        </div>
      </section>
  );
}

export function DashboardContent({ selectedId }: { selectedId?: string }) {
  const [, nav] = useLocation();
  return (
    <div className="ci-dash-page">
      <DashHeader />
      <main className="a2-body">
        <div className="ci-dash-filters">
          <span className="ci-dash-show">Show me</span>
          <Chip label="Franchise" value="ETM" />
          <Chip label="Country" value="Italy" />
          <Chip label="Competitor" value="All" />
          <span className="a2-flex" />
          <span className="ci-dash-count">12 insights match · last 4 weeks</span>
          <span className="a2-dd ci-dash-chip" aria-disabled="true"><Icon d="M12 4v11M7 10l5 5 5-5M5 20h14" small />Export view</span>
        </div>

        <div className="ci-dash-grid">
          <Bars title="Insights by competitor" rows={BY_COMPETITOR} tone="navy" />
          <Bars title="Insights by theme" rows={BY_THEME} tone="cyan" />
        </div>

        <section className="a2-table-card" aria-label="Top insights for your selection">
          <div className="ci-dash-tablehead">
            <div><h3>Top insights for your selection</h3><small>4 of 12 · most urgent first</small></div>
            <button type="button" className="a2-btn sm primary" onClick={() => nav("/dashboard/all")} data-testid="button-view-all-insights">View all insights <Icon d={icons.arrowRight} small /></button>
          </div>
          <div className="a2-thead"><span>INSIGHT</span><span>URGENCY</span><span>STRENGTH OF EVIDENCE</span><span /></div>
          <div className="ci-dash-rows">
          {TOP.map((r) => (
            <div key={r.id} className={`a2-row ci-row-static${selectedId === r.id ? " selected" : ""}`} data-testid={`row-${r.id}`}>
              <div>
                <div className="a2-row-title"><span><span className="a2-row-comp">{r.competitor}: </span><strong>{r.title}</strong></span></div>
                <p className="a2-row-sub">{r.sub}</p>
              </div>
              <UrgencyLabel urgency={r.urgency} />
              <div className="a2-str"><b>{r.strength}</b><small>{r.signals}</small></div>
              {r.opens ? (
                <button type="button" className="a2-btn sm outline" onClick={() => nav(`/insights/${r.id}`)} data-testid={`button-open-${r.id}`}>View</button>
              ) : (
                <span className="a2-btn sm outline ci-inert" aria-disabled="true">View</span>
              )}
            </div>
          ))}
          </div>
        </section>
      </main>
    </div>
  );
}

/* "View all insights": the same header, then every cleared insight as cards. Read only. */
export function AllInsightsContent({ selectedId }: { selectedId?: string }) {
  const [, nav] = useLocation();
  const all = useStore().insights;
  const [tab, setTab] = useState<"all" | "new" | "sent">("all");
  const [comp, setComp] = useState("");
  const [country, setCountry] = useState("");
  const [fr, setFr] = useState("");
  const byDropdowns = all.filter((i) => (!comp || i.competitor === comp) && (!country || i.markets.split(", ").includes(country)) && (!fr || i.franchise === fr));
  const inTab = (t: typeof tab) => byDropdowns.filter((i) => t === "all" || (t === "new" ? i.status === "new" : i.status === "sent"));
  const rows = [...inTab(tab)].sort((a, b) => URGENCY_RANK[a.urgency] - URGENCY_RANK[b.urgency]);
  const competitors = Array.from(new Set(all.map((i) => i.competitor)));
  const franchises = Array.from(new Set(all.map((i) => i.franchise)));
  const tabs: [typeof tab, string][] = [["all", "All"], ["new", "New"], ["sent", "Sent"]];
  return (
    <>
      <DashHeader />
      <main className="a2-body">
        <div className="a2-filters">
          <div className="a2-seg" role="tablist" aria-label="Filter insights">
            {tabs.map(([id, label]) => (
              <button key={id} type="button" role="tab" aria-selected={tab === id} className={tab === id ? "active" : ""} onClick={() => setTab(id)} data-testid={`tab-${id}`}>
                {label} <em>{inTab(id).length}</em>
              </button>
            ))}
          </div>
          <div className="a2-dropdowns">
            <Dropdown label={comp || "Competitor"} heading="Competitor" allLabel="All competitors" value={comp} onChange={setComp} right
              options={competitors.map((c) => ({ value: c, label: c, count: all.filter((i) => i.competitor === c).length }))} testId="dropdown-competitor" />
            <Dropdown label={country ? marketLabel(country) : "Country"} heading="Country" allLabel="All countries" value={country} onChange={setCountry} right
              options={MARKETS.map(([c, n]) => ({ value: c, label: n, count: all.filter((i) => i.markets.split(", ").includes(c)).length })).filter((o) => o.count > 0)} testId="dropdown-country" />
            <Dropdown label={fr || "Franchise"} heading="Franchise" allLabel="All franchises" value={fr} onChange={setFr} right
              options={franchises.map((c) => ({ value: c, label: c, count: all.filter((i) => i.franchise === c).length }))} testId="dropdown-franchise" />
            <span className="a2-dd ci-dash-chip" aria-disabled="true"><Icon d="M12 4v11M7 10l5 5 5-5M5 20h14" small />Export</span>
            <div className="ci-view-toggle" aria-label="Layout">
              <button type="button" aria-label="Back to the dashboard" onClick={() => nav("/dashboard")} data-testid="button-view-dashboard"><Icon d={icons.library} small /></button>
              <button type="button" className="active" aria-label="Card view" data-testid="button-view-cards"><Icon d={icons.landscape} small /></button>
            </div>
          </div>
        </div>
        <p className="ci-grid-count"><b>{rows.length} {rows.length === 1 ? "insight" : "insights"}</b> · most urgent first</p>
        {rows.length === 0 ? (
          <div className="ci-empty">
            <b>No insights match these filters</b>
            <p>Try another tab, competitor or country.</p>
            <button type="button" className="a2-btn sm outline" onClick={() => { setTab("all"); setComp(""); setCountry(""); setFr(""); }} data-testid="button-reset-filters">Clear filters</button>
          </div>
        ) : (
          <div className="ci-gcards">
            {rows.map((r) => {
              const opens = r.id === "olympus-backorder";
              return (
                <article key={r.id} className={`ci-gcard${selectedId === r.id ? " selected" : ""}`} data-testid={`card-${r.id}`}>
                  <div className="ci-gcard-top">
                    <UrgencyLabel urgency={r.urgency} />
                    {r.status === "new" && <span className="a2-tag cyan">New</span>}
                    {r.status === "sent" && <span className="a2-tag cyan">Sent</span>}
                  </div>
                  <small className="ci-gcard-comp">{r.competitor}</small>
                  <h3>{r.title.charAt(0).toUpperCase() + r.title.slice(1)}</h3>
                  <p className="ci-gcard-sub">{r.category} · {r.markets}</p>
                  <div className="ci-gcard-foot">
                    <div className="a2-str"><b>{r.strength}</b><small>{r.signalsText}</small></div>
                    {opens ? (
                      <button type="button" className="a2-btn sm outline" onClick={() => nav(`/insights/${r.id}?from=all`)} data-testid={`button-open-${r.id}`}>View</button>
                    ) : (
                      <span className="a2-btn sm outline ci-inert" aria-disabled="true">View</span>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>
    </>
  );
}
