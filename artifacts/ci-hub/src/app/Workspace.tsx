import { useEffect, useMemo, useState } from "react";
import { useLocation, useSearch } from "wouter";
import { Icon, icons, UrgencyLabel } from "@/a2/_shared/Shell";
import { useMarketInsights, useStore, type Insight } from "@/store/store";
import { MARKETS, ORDER, SHORT } from "@/store/content";
import { CardBody } from "./InsightCard";
import { FiltersButton, RowTitle, StrengthCell } from "./Library";
import { Dropdown, Modal } from "./Shell";

/* CI Lead three-pane view: digest strip on top, insight list in the middle, insight card on the right. */

export type ListFilter = "all" | "new" | "urgent" | "hold";

export const LIST_FILTERS: [ListFilter, string][] = [
  ["all", "All insights"],
  ["new", "New"],
  ["urgent", "Urgent insights"],
  ["hold", "Compliance review"],
];

export function matchesFilter(f: ListFilter) {
  return (i: Insight) =>
    f === "new" ? i.status === "new"
    : f === "urgent" ? i.urgency === "High" && i.status !== "sent"
    : f === "hold" ? !!i.held
    : true;
}

export function readFilter(search: string): ListFilter {
  const f = new URLSearchParams(search).get("f");
  return f === "new" || f === "urgent" || f === "hold" ? f : "all";
}

/* Short title and subtitle for each insight in the list. */
const LIST_TEXT: Record<string, [string, string]> = {
  "olympus-backorder": ["Olympus backorder", "Biopsy forceps and snares"],
  "cook-eol": ["Cook Medical end of life", "Biliary stent range"],
  "microtech-evt": ["Micro-Tech EVT launch", "Shown at ESGE, aimed at Endo-SPONGE"],
  "microtech-clips": ["Micro-Tech low-cost clips", "Pushed in UK tenders"],
  "olympus-duodenoscope": ["Olympus image drop-outs", "Complaints on a duodenoscope"],
  "steris-510k": ["STERIS 510(k)", "New snare range submitted"],
};

function DigestStrip({ openId }: { openId: string }) {
  const { digest } = useStore();
  const [, nav] = useLocation();
  return (
    <div className="ci-ws-digest">
      <Icon d={icons.send} small />
      {digest.scheduled ? (
        <span><b>Week 50 digest scheduled</b> · goes out {digest.when.replace(" · ", " at ")}</span>
      ) : (
        <span><b>This week's digest is ready</b></span>
      )}
      <span className="a2-flex" />
      {digest.scheduled ? (
        <button type="button" className="a2-btn sm primary" onClick={() => nav("/digest/scheduled")} data-testid="button-view-digest">View digest <Icon d={icons.arrowRight} small /></button>
      ) : (
        <>
          <button type="button" className="a2-btn sm outline" onClick={() => nav(`/insights/${openId}?view=select`)} data-testid="button-personalise">Personalise selection</button>
          <button type="button" className="a2-btn sm primary" onClick={() => nav("/digest")} data-testid="button-review-digest">Review and send digest <Icon d={icons.arrowRight} small /></button>
        </>
      )}
    </div>
  );
}

/* Digest selection while a card stays open: the strip becomes the selection bar and the list gets checkboxes. */
function SelectStrip({ picked, total, onAll, onClear, onCancel, onReview }: { picked: Insight[]; total: number; onAll: () => void; onClear: () => void; onCancel: () => void; onReview: () => void }) {
  return (
    <div className="ci-ws-digest selecting" role="region" aria-label="Digest selection">
      <span className="a2-sel-count sm" data-testid="text-selected-count">{picked.length}</span>
      <span className="ci-sel-text"><b>of {total} insights selected for the Week 50 digest</b><small>{picked.map((r) => SHORT[r.id]).join(" · ") || "Nothing selected yet"}</small></span>
      <span className="a2-flex" />
      <button type="button" className="a2-link" onClick={onAll} data-testid="button-select-all">Select all</button>
      <button type="button" className="a2-link" onClick={onClear} data-testid="button-clear">Clear</button>
      <button type="button" className="a2-btn sm outline" onClick={onCancel} data-testid="button-cancel-select">Cancel</button>
      <button type="button" className="a2-btn sm primary" disabled={picked.length === 0} onClick={onReview} data-testid="button-review-send">
        Review and send digest ({picked.length}) <Icon d={icons.arrowRight} small />
      </button>
    </div>
  );
}

/* Sort orders for the list. "Priority" is the curated order the CI team set. */
type SortKey = "priority" | "urgency" | "strength" | "signals" | "competitor";
const RANK: Record<string, number> = { High: 0, Strong: 0, Medium: 1, Moderate: 1, Low: 2, Weak: 2 };
const signalCount = (i: Insight) => parseInt(i.signalsText, 10) || 0;
const byOrder = (a: Insight, b: Insight) => ORDER.indexOf(a.id) - ORDER.indexOf(b.id);
const SORTS: Record<SortKey, (a: Insight, b: Insight) => number> = {
  priority: byOrder,
  urgency: (a, b) => RANK[a.urgency] - RANK[b.urgency] || byOrder(a, b),
  strength: (a, b) => (RANK[a.strength] ?? 3) - (RANK[b.strength] ?? 3) || byOrder(a, b),
  signals: (a, b) => signalCount(b) - signalCount(a) || byOrder(a, b),
  competitor: (a, b) => a.competitor.localeCompare(b.competitor) || byOrder(a, b),
};
const SORT_OPTIONS: { value: SortKey; label: string }[] = [
  { value: "priority", label: "Priority" },
  { value: "urgency", label: "Urgency, high first" },
  { value: "strength", label: "Strength, strongest first" },
  { value: "signals", label: "Most signals" },
  { value: "competitor", label: "Competitor, A to Z" },
];

function urgencyLine(i: Insight) {
  const base = i.urgency === "High" ? "High urgency" : i.urgency;
  return i.held ? `${base} · on compliance hold` : base;
}

function ListItem({ i, selected, onOpen, pick }: { i: Insight; selected: boolean; onOpen: () => void; pick?: { on: boolean; toggle: () => void } }) {
  const [title, sub] = LIST_TEXT[i.id] ?? [`${i.competitor}: ${i.title}`, i.category];
  const signals = i.signalsText.split(" · ")[0];
  const meta = [i.markets, signals, i.strength, i.status === "sent" ? "Sent" : ""].filter(Boolean).join(" · ");
  const item = (
    <button type="button" className={`ci-ws-item${selected ? " on" : ""}${i.held ? " held" : ""}`} onClick={onOpen} aria-current={selected || undefined} data-testid={`row-${i.id}`}>
      <span className={`ci-ws-urg ${i.urgency.toLowerCase()}`}><i />{urgencyLine(i)}</span>
      <b>{title}</b>
      <span className="ci-ws-sub">{sub}</span>
      <span className="ci-ws-meta">{meta}</span>
    </button>
  );
  if (!pick) return item;
  return (
    <div className={`ci-ws-pickrow${selected ? " on" : ""}${pick.on ? " picked" : ""}`}>
      <input type="checkbox" className="a2-check" checked={pick.on} disabled={i.held} onChange={pick.toggle}
        title={i.held ? "Can be added once the pricing mention has been reviewed" : undefined}
        aria-label={`Include ${title} in the digest`} data-testid={`check-${i.id}`} />
      {item}
    </div>
  );
}

function DigestSelect() {
  const store = useStore();
  const [, nav] = useLocation();
  const [picked, setPicked] = useState<Set<string>>(() => new Set(store.digest.selection));
  const rows = ORDER.map((id) => store.insights.find((i) => i.id === id)).filter((i): i is Insight => !!i);
  const toggle = (id: string) => setPicked((p) => { const n = new Set(p); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const selectable = rows.filter((r) => !r.held).map((r) => r.id);
  const ordered = rows.filter((r) => picked.has(r.id));
  return (
    <div className="ci-ws-select">
      <div className="a2-banner info">
        <b>Choose the insights for the Week 50 digest</b>
        <span>Tick the ones to include. The pricing insight can be added once it has been reviewed.</span>
        <span className="a2-flex" />
        <button type="button" className="a2-link" onClick={() => setPicked(new Set(selectable))} data-testid="button-select-all">Select all</button>
        <button type="button" className="a2-link" onClick={() => setPicked(new Set())} data-testid="button-clear">Clear</button>
      </div>
      <section className="a2-table-card" aria-label="Insights list">
        <div className="a2-thead check"><span /><span>INSIGHT</span><span>URGENCY</span><span>STRENGTH OF EVIDENCE</span><span /></div>
        {rows.map((row) => {
          const on = picked.has(row.id);
          return (
            <div key={row.id} className={`a2-row check${row.held ? " held" : ""}${on ? " picked" : ""}`} onClick={() => !row.held && toggle(row.id)} data-testid={`row-${row.id}`}>
              <input type="checkbox" className="a2-check" checked={on} disabled={row.held} onChange={() => toggle(row.id)} onClick={(e) => e.stopPropagation()}
                aria-label={`Include ${row.competitor}: ${row.title}`} data-testid={`check-${row.id}`} />
              <div><RowTitle row={row} /><p className="a2-row-sub">{row.category} · {row.markets}</p></div>
              <UrgencyLabel urgency={row.urgency} />
              <StrengthCell strength={row.strength} />
              <button type="button" className={`a2-btn sm ${row.held ? "review" : "outline"}`} onClick={(e) => { e.stopPropagation(); nav(`/insights/${row.id}`); }}>{row.held ? "Review" : "View"}</button>
            </div>
          );
        })}
      </section>
      <footer className="a2-digest-bar" aria-label="Digest selection">
        <span className="a2-sel-count" data-testid="text-selected-count">{picked.size}</span>
        <div>
          <b>of {rows.length} insights selected</b>
          <small>{ordered.map((r) => SHORT[r.id]).join(" · ") || "Nothing selected yet"}</small>
        </div>
        <div className="a2-digest-actions">
          <button type="button" className="a2-btn ghost-dark" onClick={() => nav("/insights")} data-testid="button-cancel-select">Cancel</button>
          <button type="button" className="a2-btn white" disabled={picked.size === 0} data-testid="button-review-send"
            onClick={() => { store.setSelection(ordered.map((r) => r.id)); nav("/digest"); }}>
            Review and send digest ({picked.size}) →
          </button>
        </div>
      </footer>
    </div>
  );
}

export function LeadWorkspace({ selectedId }: { selectedId?: string }) {
  const store = useStore();
  const search = useSearch();
  const [, nav] = useLocation();
  const open = (id: string) => guard(() => nav(hrefFor(id)));
  const params = new URLSearchParams(search);
  const filter = readFilter(search);
  const all = useMarketInsights();
  const [q, setQ] = useState("");
  const [comp, setComp] = useState("");
  const [country, setCountry] = useState("");
  const [fr, setFr] = useState("");
  const [urg, setUrg] = useState("");
  const [str, setStr] = useState("");
  const [sort, setSort] = useState<SortKey>("priority");
  const [pending, setPending] = useState<(() => void) | null>(null);
  const [picked, setPicked] = useState<Set<string>>(() => new Set(store.digest.selection));
  const selectMode = params.get("view") === "select";
  useEffect(() => { if (selectMode) setPicked(new Set(store.digest.selection)); }, [selectMode]); // eslint-disable-line react-hooks/exhaustive-deps

  const rows = useMemo(() => {
    const t = q.trim().toLowerCase();
    return ORDER.map((id) => all.find((i) => i.id === id)).filter((i): i is Insight => !!i)
      .filter(matchesFilter(filter))
      .filter((i) => (!comp || i.competitor === comp) && (!country || i.markets.split(", ").includes(country)) && (!fr || i.franchise === fr)
        && (!urg || i.urgency === urg) && (!str || i.strength === str))
      .filter((i) => !t || [i.competitor, i.title, i.cardTitle, i.category, i.markets, LIST_TEXT[i.id]?.join(" ")].join(" ").toLowerCase().includes(t))
      .sort(SORTS[sort]);
  }, [all, filter, q, comp, country, fr, urg, str, sort]);

  const selecting = params.get("view") === "select";
  if (selecting && !selectedId) return <DigestSelect />;

  const qs = selecting ? "?view=select" : filter === "all" ? "" : `?f=${filter}`;
  const hrefFor = (id: string) => `/insights/${id}${qs}`;
  const currentId = selectedId;
  const current = store.insights.find((i) => i.id === currentId);
  const guard = (fn: () => void) => { if (store.hold === "applied") setPending(() => fn); else fn(); };
  const competitors = Array.from(new Set(store.insights.map((i) => i.competitor)));
  const franchises = Array.from(new Set(store.insights.map((i) => i.franchise)));
  const clear = () => { setQ(""); setComp(""); setCountry(""); setFr(""); setUrg(""); setStr(""); };
  const closeCard = () => guard(() => nav(`/insights${qs}`));
  const title = LIST_FILTERS.find(([f]) => f === filter)?.[1] ?? "All insights";

  const toggle = (id: string) => setPicked((p) => { const n = new Set(p); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const allRows = ORDER.map((id) => store.insights.find((i) => i.id === id)).filter((i): i is Insight => !!i);
  const pickedRows = allRows.filter((r) => picked.has(r.id));

  return (
    <div className="ci-ws">
      {selecting && current ? (
        <SelectStrip picked={pickedRows} total={allRows.length}
          onAll={() => setPicked(new Set(allRows.filter((r) => !r.held).map((r) => r.id)))}
          onClear={() => setPicked(new Set())}
          onCancel={() => guard(() => { setPicked(new Set(store.digest.selection)); nav(`/insights/${current.id}`); })}
          onReview={() => guard(() => { store.setSelection(pickedRows.map((r) => r.id)); nav("/digest"); })} />
      ) : (
        <DigestStrip openId={current?.id ?? rows[0]?.id ?? ORDER[0]} />
      )}
      <div className="ci-ws-panes">
        <section className={`ci-ws-list${current ? "" : " full"}`} aria-label="Insights list">
          <div className="ci-ws-list-head">
            <div className="ci-ws-list-title"><h1>{title}</h1><span>{rows.length} {rows.length === 1 ? "result" : "results"}</span></div>
            <div className="ci-ws-search-row">
              <label className="ci-ws-search">
                <Icon d={icons.search} small />
                <input type="search" placeholder="Search this list" aria-label="Search this list" value={q} onChange={(e) => setQ(e.target.value)} data-testid="input-list-search" />
              </label>
              <FiltersButton
                groups={[
                  { key: "competitor", title: "Competitor", value: comp, onChange: setComp, options: competitors.map((c) => ({ value: c, label: c })) },
                  { key: "country", title: "Country", value: country, onChange: setCountry,
                    options: MARKETS.map(([c, n]) => ({ value: c, label: n, count: all.filter((i) => i.markets.split(", ").includes(c)).length })).filter((o) => o.count > 0) },
                  { key: "franchise", title: "Franchise", value: fr, onChange: setFr, options: franchises.map((c) => ({ value: c, label: c })) },
                  { key: "urgency", title: "Urgency", value: urg, onChange: setUrg, options: ["High", "Medium", "Low"].map((v) => ({ value: v, label: v })) },
                  { key: "strength", title: "Strength of evidence", value: str, onChange: setStr, options: ["Strong", "Moderate", "Weak"].map((v) => ({ value: v, label: v })) },
                ]}
              />
              <Dropdown className="a2-dd ci-sort-dd" heading="Sort by" right value={sort} onChange={(v) => setSort(v as SortKey)}
                label={<><Icon d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4" small />Sort</>}
                options={SORT_OPTIONS} testId="dropdown-sort" />
            </div>
          </div>
          <div className="ci-ws-items">
            {rows.length === 0 && (
              <div className="ci-empty">
                <b>No insights match</b>
                <p>Try another search or clear the filters.</p>
                <button type="button" className="a2-btn sm outline" onClick={clear} data-testid="button-reset-filters">Clear filters</button>
              </div>
            )}
            {current
              ? rows.map((i) => <ListItem key={i.id} i={i} selected={i.id === currentId} onOpen={() => open(i.id)}
                pick={selecting ? { on: picked.has(i.id), toggle: () => toggle(i.id) } : undefined} />)
              : rows.length > 0 && (
                <div className="ci-ws-table">
                  <div className="a2-thead"><span>INSIGHT</span><span>URGENCY</span><span>STRENGTH OF EVIDENCE</span><span /></div>
                  {rows.map((row) => (
                    <div key={row.id} className={`a2-row ci-ws-trow${row.held ? " held" : ""}`} onClick={() => open(row.id)} data-testid={`row-${row.id}`}>
                      <div><RowTitle row={row} /><p className="a2-row-sub">{row.category} · {row.markets}</p></div>
                      <UrgencyLabel urgency={row.urgency} />
                      <StrengthCell strength={row.strength} />
                      <button type="button" className={`a2-btn sm ${row.held ? "review" : "outline"}`} onClick={(e) => { e.stopPropagation(); open(row.id); }} data-testid={`button-open-${row.id}`}>
                        {row.held ? "Review" : "View"}
                      </button>
                    </div>
                  ))}
                </div>
              )}
          </div>
        </section>
        {current && (
          <section className="ci-ws-card" aria-label="Insight card">
            <CardBody key={current.id} ins={current} autoSend={params.get("send") === "1"} guard={guard}
              pane={{ order: rows.map((r) => r.id), hrefFor, onClose: closeCard }} />
          </section>
        )}
      </div>
      {pending && (
        <Modal>
          <div className="a2-modal" role="dialog" aria-modal="true" aria-labelledby="ci-unsaved">
            <h3 id="ci-unsaved">Save your edit first?</h3>
            <p>You removed the competitor price from this insight. If you leave without saving, the price comes back and the insight stays on hold.</p>
            <div className="a2-modal-acts">
              <button type="button" className="a2-btn sm primary" onClick={() => { store.saveEdit(); const f = pending; setPending(null); f(); }} data-testid="button-save-close">Save and continue</button>
              <button type="button" className="a2-btn sm outline" onClick={() => { store.discardEdit(); const f = pending; setPending(null); f(); }} data-testid="button-discard">Discard edit</button>
              <span className="a2-flex" />
              <button type="button" className="a2-link plain" onClick={() => setPending(null)} data-testid="button-keep-editing">Keep editing</button>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
}
