import { useState } from "react";
import { useLocation } from "wouter";
import type { Urgency } from "@/a2/_shared/data";
import { Icon, icons, UrgencyLabel } from "@/a2/_shared/Shell";
import { URGENCY_RANK, useStore } from "@/store/store";
import { MARKETS } from "@/store/content";
import { Dropdown, marketLabel } from "./Shell";
import { StrengthCell } from "./Library";

/* Regional sales manager (Italy · ETM) dashboard, opened from the weekly digest email.
   Wording and numbers follow wireframe A2 · 7. Only the first insight opens a card. */

/* Demo insights behind the dashboard. The default selection (ETM, Italy, all competitors) gives the wireframe numbers:
   12 insights; Olympus 5, Micro-Tech 4, Cook Medical 2, STERIS 1; supply 4, launch 3, tender 3, training 2. */
interface DashRow { id: string; competitor: string; title: string; sub: string; theme: string; franchise: string; countries: string[]; urgency: Urgency; strength: string; opens?: boolean }
const ALL_EU = ["IT", "ES", "FR", "DE", "NL"];
const ROWS: DashRow[] = [
  { id: "olympus-backorder", competitor: "Olympus", title: "can't supply biopsy forceps and snares", sub: "Supply & availability · IT, ES, FR", theme: "Supply and availability", franchise: "ETM", countries: ["IT", "ES", "FR"], urgency: "High", strength: "Strong", opens: true },
  { id: "olympus-loan", competitor: "Olympus", title: "offered free loan stock to two Milan accounts", sub: "Account offer · IT", theme: "Tender activity", franchise: "ETM", countries: ["IT"], urgency: "High", strength: "Moderate" },
  { id: "microtech-evt", competitor: "Micro-Tech", title: "launched an EVT system aimed at Endo-SPONGE", sub: "Product launch · EMEA", theme: "Launch", franchise: "ETM", countries: ALL_EU, urgency: "Medium", strength: "Moderate" },
  { id: "microtech-workshop", competitor: "Micro-Tech", title: "ran a clip workshop for Milan endoscopists", sub: "Training and events · IT", theme: "Training and events", franchise: "ETM", countries: ["IT"], urgency: "Medium", strength: "Moderate" },
  { id: "olympus-snare-delay", competitor: "Olympus", title: "delayed snare deliveries to Rome hospitals", sub: "Supply & availability · IT", theme: "Supply and availability", franchise: "ETM", countries: ["IT"], urgency: "Medium", strength: "Moderate" },
  { id: "cook-stent-eol", competitor: "Cook Medical", title: "is ending a stent range used in ETM lists", sub: "End of life · IT, DK", theme: "Supply and availability", franchise: "ETM", countries: ["IT"], urgency: "Medium", strength: "Moderate" },
  { id: "microtech-tender", competitor: "Micro-Tech", title: "bid on clips in a Lombardy regional tender", sub: "Tender activity · IT", theme: "Tender activity", franchise: "ETM", countries: ["IT"], urgency: "Medium", strength: "Weak" },
  { id: "olympus-ration", competitor: "Olympus", title: "is rationing biopsy forceps to key accounts", sub: "Supply & availability · IT", theme: "Supply and availability", franchise: "ETM", countries: ["IT"], urgency: "Medium", strength: "Weak" },
  { id: "olympus-preview", competitor: "Olympus", title: "previewed a single-use duodenoscope at a Rome congress", sub: "Product launch · IT", theme: "Launch", franchise: "ETM", countries: ["IT"], urgency: "Low", strength: "Weak" },
  { id: "microtech-clip", competitor: "Micro-Tech", title: "launched a new rotatable clip", sub: "Product launch · IT, ES", theme: "Launch", franchise: "ETM", countries: ["IT", "ES"], urgency: "Low", strength: "Moderate" },
  { id: "cook-veneto", competitor: "Cook Medical", title: "won a Veneto tender for dilation balloons", sub: "Tender activity · IT", theme: "Tender activity", franchise: "ETM", countries: ["IT"], urgency: "Low", strength: "Weak" },
  { id: "steris-turin", competitor: "STERIS", title: "ran a reprocessing training day in Turin", sub: "Training and events · IT", theme: "Training and events", franchise: "ETM", countries: ["IT"], urgency: "Low", strength: "Weak" },
  { id: "fujifilm-service", competitor: "Fujifilm", title: "offered extended service contracts to Madrid hospitals", sub: "Tender activity · ES", theme: "Tender activity", franchise: "ETM", countries: ["ES"], urgency: "Medium", strength: "Moderate" },
  { id: "microtech-madrid", competitor: "Micro-Tech", title: "ran clip training for nurses in Madrid", sub: "Training and events · ES", theme: "Training and events", franchise: "ETM", countries: ["ES"], urgency: "Low", strength: "Weak" },
  { id: "steris-510k", competitor: "STERIS", title: "submitted a 510(k) for a new snare range", sub: "Regulatory · DE", theme: "Regulatory", franchise: "ETM", countries: ["DE"], urgency: "Low", strength: "Strong" },
  { id: "olympus-dropout", competitor: "Olympus", title: "has image drop-out complaints on a duodenoscope", sub: "Quality complaint · IT, NL", theme: "Quality", franchise: "Imaging", countries: ["IT", "NL"], urgency: "Medium", strength: "Weak" },
  { id: "boston-stent", competitor: "Boston Scientific", title: "launched a biliary stent in France", sub: "Product launch · FR", theme: "Launch", franchise: "Biliary", countries: ["FR"], urgency: "Medium", strength: "Moderate" },
  { id: "cook-biliary-it", competitor: "Cook Medical", title: "is ending a biliary stent range", sub: "End of life · IT, DK", theme: "Supply and availability", franchise: "Biliary", countries: ["IT"], urgency: "High", strength: "Moderate" },
];
const COUNTRY_NAMES: [string, string][] = [["IT", "Italy"], ["ES", "Spain"], ["FR", "France"], ["DE", "Germany"], ["NL", "Netherlands"]];
const countryName = (c: string) => COUNTRY_NAMES.find(([k]) => k === c)?.[1] ?? c;
const uniq = (xs: string[]) => Array.from(new Set(xs));

function tally(rows: DashRow[], key: (r: DashRow) => string): [string, number][] {
  const m = new Map<string, number>();
  rows.forEach((r) => m.set(key(r), (m.get(key(r)) ?? 0) + 1));
  return Array.from(m.entries()).sort((a, b) => b[1] - a[1]);
}

function Bars({ title, rows, tone, scope }: { title: string; rows: [string, number][]; tone: "navy" | "cyan"; scope: string }) {
  const max = Math.max(1, ...rows.map(([, n]) => n));
  return (
    <section className="ci-dash-card" aria-label={title}>
      <h3>{title}</h3>
      <small>{scope}</small>
      <div className="ci-dash-bars">
        {rows.length === 0 && <span className="ci-dash-count">No insights for this selection</span>}
        {rows.slice(0, 4).map(([label, n]) => (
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
          <div className="a2-summary-ai ci-no-ai-line">
            <span className="a2-ai-chip">AI summary</span>
            <p>Olympus is the most active competitor and it is on the back foot: three of its five insights are supply problems. Micro-Tech is building presence in northern Italy with a clip workshop and an EVT launch.</p>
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
  const [fr, setFr] = useState("ETM");
  const [country, setCountry] = useState("IT");
  const [comp, setComp] = useState("");
  const inScope = (r: DashRow, skip?: "fr" | "country" | "comp") =>
    (skip === "fr" || !fr || r.franchise === fr) && (skip === "country" || !country || r.countries.includes(country)) && (skip === "comp" || !comp || r.competitor === comp);
  const rows = ROWS.filter((r) => inScope(r)).sort((a, b) => URGENCY_RANK[a.urgency] - URGENCY_RANK[b.urgency]);
  const top = rows.slice(0, 4);
  const scope = [fr || "All franchises", country ? countryName(country) : "All countries", comp].filter(Boolean).join(", ");
  const opts = (vals: string[], skip: "fr" | "country" | "comp", get: (r: DashRow) => string[], name = (v: string) => v) =>
    vals.map((v) => ({ value: v, label: name(v), count: ROWS.filter((r) => inScope(r, skip) && get(r).includes(v)).length }));
  return (
    <div className="ci-dash-page">
      <DashHeader />
      <main className="a2-body">
        <div className="ci-dash-filters">
          <span className="ci-dash-show">Show me</span>
          <Dropdown className="a2-dd ci-dash-chip ci-dash-dd" label={<>Franchise: <b>{fr || "All"}</b></>} heading="Franchise" allLabel="All franchises" value={fr} onChange={setFr}
            options={opts(uniq(ROWS.map((r) => r.franchise)), "fr", (r) => [r.franchise])} testId="dropdown-dash-franchise" />
          <Dropdown className="a2-dd ci-dash-chip ci-dash-dd" label={<>Country: <b>{country ? countryName(country) : "All"}</b></>} heading="Country" allLabel="All countries" value={country} onChange={setCountry}
            options={opts(COUNTRY_NAMES.map(([c]) => c), "country", (r) => r.countries, countryName)} testId="dropdown-dash-country" />
          <Dropdown className="a2-dd ci-dash-chip ci-dash-dd" label={<>Competitor: <b>{comp || "All"}</b></>} heading="Competitor" allLabel="All competitors" value={comp} onChange={setComp}
            options={opts(uniq(ROWS.map((r) => r.competitor)), "comp", (r) => [r.competitor])} testId="dropdown-dash-competitor" />
          <span className="a2-flex" />
          <span className="ci-dash-count" data-testid="text-dash-count">{rows.length} {rows.length === 1 ? "insight matches" : "insights match"}</span>
          <span className="a2-dd ci-dash-chip" aria-disabled="true"><Icon d="M12 4v11M7 10l5 5 5-5M5 20h14" small />Export view</span>
        </div>

        <div className="ci-dash-grid">
          <Bars title="Insights by competitor" rows={tally(rows, (r) => r.competitor)} tone="navy" scope={scope} />
          <Bars title="Insights by theme" rows={tally(rows, (r) => r.theme)} tone="cyan" scope={scope} />
        </div>

        <section className="a2-table-card" aria-label="Top insights for your selection">
          <div className="ci-dash-tablehead">
            <div><h3>Top insights for your selection</h3><small>{top.length} of {rows.length} · most urgent first</small></div>
            <button type="button" className="a2-btn sm primary" onClick={() => nav("/dashboard/all")} data-testid="button-view-all-insights">View all insights <Icon d={icons.arrowRight} small /></button>
          </div>
          <div className="a2-thead"><span>INSIGHT</span><span>URGENCY</span><span>STRENGTH OF EVIDENCE</span><span /></div>
          <div className="ci-dash-rows">
          {top.length === 0 && (
            <div className="ci-empty">
              <b>No insights match this selection</b>
              <p>Try another franchise, country or competitor.</p>
              <button type="button" className="a2-btn sm outline" onClick={() => { setFr("ETM"); setCountry("IT"); setComp(""); }} data-testid="button-dash-reset">Back to ETM, Italy</button>
            </div>
          )}
          {top.map((r) => (
            <div key={r.id} className={`a2-row ci-row-static${selectedId === r.id ? " selected" : ""}`} data-testid={`row-${r.id}`}>
              <div>
                <div className="a2-row-title"><span><span className="a2-row-comp">{r.competitor}: </span><strong>{r.title}</strong></span></div>
                <p className="a2-row-sub">{r.sub}</p>
              </div>
              <UrgencyLabel urgency={r.urgency} />
              <StrengthCell strength={r.strength} />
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
                    <StrengthCell strength={r.strength} />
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
