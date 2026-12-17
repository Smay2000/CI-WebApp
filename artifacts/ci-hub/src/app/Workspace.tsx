import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { useLocation, useSearch } from "wouter";
import { Icon, icons, solarNav, UrgencyLabel } from "@/a2/_shared/Shell";
import { URGENCY_RANK, useMarketInsights, useStore, type Insight } from "@/store/store";
import { COUNTRY_NAMES, countryName, DASH_SORT_OPTIONS, DASH_SORTS, inSelection, matchesDashFilter, readDashFilter, ROWS, type DashSort } from "./dashData";
import { MARKETS, ORDER, SHORT } from "@/store/content";
import { CardBody } from "./InsightCard";
import { EXTRA_LIST_TEXT } from "@/store/moreInsights";
import { FiltersButton, RowTitle, StrengthCell } from "./Library";
import { Dropdown, Modal } from "./Shell";
import { ExportDialog } from "./ExportDialog";

/* CI Lead three-pane view: digest strip on top, insight list in the middle, insight card on the right. */

export type ListFilter = "all" | "new" | "urgent" | "hold";

export const LIST_FILTERS: [ListFilter, string][] = [
  ["all", "All Insights"],
  ["new", "New Insights"],
  ["urgent", "Urgent Insights"],
  ["hold", "Compliance Review"],
];

export function matchesFilter(f: ListFilter) {
  return (i: Insight) =>
    /* New includes insights waiting on compliance review: they are new to the CI Lead too. */
    f === "new" ? i.status === "new" || !!i.held
    : f === "urgent" ? i.urgency === "High" && i.status !== "sent"
    : f === "hold" ? !!i.held
    : true;
}

export function readFilter(search: string): ListFilter {
  const f = new URLSearchParams(search).get("f");
  /* The landing page is New; All insights is the second section. */
  return f === "all" || f === "urgent" || f === "hold" ? f : "new";
}

/* Short title and subtitle for each insight in the list. */
const LIST_TEXT: Record<string, [string, string]> = {
  "olympus-backorder": ["Olympus backorder", "Biopsy forceps and snares"],
  "cook-eol": ["Cook Medical end of life", "Biliary stent range"],
  "microtech-evt": ["Micro-Tech EVT launch", "Shown at ESGE, aimed at Endo-SPONGE"],
  "microtech-clips": ["Micro-Tech low-cost clips", "Pushed in UK tenders"],
  "olympus-duodenoscope": ["Olympus image drop-outs", "Complaints on a duodenoscope"],
  "steris-510k": ["STERIS 510(k)", "New snare range submitted"],
  ...EXTRA_LIST_TEXT,
};

/* Review and send digest goes straight to the digest: the starred insights if any, otherwise every insight that can be sent. */
function DigestStrip({ onReview }: { onReview: () => void }) {
  const { digest, starred, insights } = useStore();
  const starCount = starred.filter((id) => insights.some((i) => i.id === id && !i.held && i.status !== "sent")).length;
  const [, nav] = useLocation();
  return (
    <div className="ci-ws-digest">
      <Icon d={solarNav.sendNav} />
      {digest.scheduled ? (
        <span><b>Week 50 digest scheduled</b> · goes out {digest.when.replace(" · ", " at ")}</span>
      ) : (
        <span><b>This week's digest is ready.</b> Deselect all to personalise it.</span>
      )}
      <span className="a2-flex" />
      {digest.scheduled ? (
        <button type="button" className="a2-btn sm primary" onClick={() => nav("/digest/scheduled")} data-testid="button-view-digest">View digest <Icon d={icons.arrowRight} small /></button>
      ) : (
        <button type="button" className="a2-btn sm primary" onClick={onReview} data-testid="button-review-digest">Review and send digest{starCount > 0 ? ` (${starCount})` : ""} <Icon d={icons.arrowRight} small /></button>
      )}
    </div>
  );
}

const STAR = "M12 3.5l2.6 5.3 5.9.9-4.25 4.1 1 5.8L12 16.85 6.75 19.6l1-5.8L3.5 9.7l5.9-.9z";

/* Star an insight while reading: starred insights are what goes into the digest. */
function StarButton({ id, label }: { id: string; label: string }) {
  const { starred, toggleStar } = useStore();
  const on = starred.includes(id);
  return (
    <button type="button" className={`ci-star${on ? " on" : ""}`} aria-pressed={on} aria-label={on ? `Unstar ${label}` : `Star ${label} for the digest`}
      title={on ? "Starred for the digest" : "Star for the digest"}
      onClick={(e) => { e.stopPropagation(); toggleStar(id); }} data-testid={`button-star-${id}`}>
      <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d={STAR} /></svg>
    </button>
  );
}

/* Star every insight in the current list at once (the held pricing insight cannot go in the digest, so it is skipped). */
function StarAll({ rows }: { rows: Insight[] }) {
  const { starred, setStarred } = useStore();
  const ids = rows.filter((r) => !r.held && r.status !== "sent").map((r) => r.id);
  const allOn = ids.length > 0 && ids.every((id) => starred.includes(id));
  return (
    <button type="button" className={`ci-star-all${allOn ? " on" : ""}`} disabled={ids.length === 0} aria-pressed={allOn} aria-label={allOn ? "Deselect all" : "Select all"} title={allOn ? "Deselect all" : "Select all"}
      onClick={() => setStarred(allOn ? starred.filter((id) => !ids.includes(id)) : Array.from(new Set([...starred, ...ids])))}
      data-testid="button-star-all">
      <svg width="15" height="15" viewBox="0 0 24 24" aria-hidden="true"><path d={STAR} /></svg>
    </button>
  );
}

/* Digest selection while a card stays open: the strip becomes the selection bar and the list gets checkboxes. */
function SelectStrip({ picked, total, onCancel, onReview }: { picked: Insight[]; total: number; onCancel: () => void; onReview: () => void }) {
  return (
    <div className="ci-ws-digest selecting" role="region" aria-label="Digest selection">
      <span className="a2-sel-count sm" data-testid="text-selected-count">{picked.length}</span>
      <span className="ci-sel-text"><b>of {total} insights selected for the Week 50 digest</b><small>{picked.map((r) => SHORT[r.id]).join(" · ") || "Nothing selected yet"}</small></span>
      <span className="a2-flex" />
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

function ListItem({ i, selected, onOpen, pick, starrable }: { i: Insight; selected: boolean; onOpen: () => void; pick?: { on: boolean; toggle: () => void }; starrable: boolean }) {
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
  const star = starrable ? <StarButton id={i.id} label={title} /> : null;
  if (!pick) return <div className="ci-ws-itemwrap">{item}{star}</div>;
  return (
    <div className={`ci-ws-pickrow ci-ws-itemwrap${selected ? " on" : ""}${pick.on ? " picked" : ""}`}>
      <input type="checkbox" className="a2-check" checked={pick.on} disabled={i.held} onChange={pick.toggle}
        title={i.held ? "Can be added once the pricing mention has been reviewed" : undefined}
        aria-label={`Include ${title} in the digest`} data-testid={`check-${i.id}`} />
      {item}
      {star}
    </div>
  );
}

/* Width of the list next to an open card. Kept outside the component so it survives moving between cards. */
const LIST_MIN = 240;
const CARD_MIN = 420;
const CARD_CLOSE = 220;
let savedListW = 330;

/* Drag handle between the list and the card. Drag left to widen the card, right to narrow it; dragging it almost to the right edge closes the card. */
function useCurtain(onClose: () => void, open: boolean, animateOnMount = false) {
  const panes = useRef<HTMLDivElement>(null);
  const [listW, setListW] = useState(savedListW);
  /* Opening a card from the full list: the card grows in from the right edge to its width. */
  const [opening, setOpening] = useState<null | "start" | "run">(null);
  const wasOpen = useRef(animateOnMount ? false : open);
  useLayoutEffect(() => {
    const was = wasOpen.current;
    wasOpen.current = open;
    if (!open || was || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setOpening("start");
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => { raf2 = requestAnimationFrame(() => setOpening("run")); });
    const done = window.setTimeout(() => setOpening(null), 460);
    /* Restoring the previous value keeps the effect repeatable (React runs mount effects twice in development). */
    return () => { cancelAnimationFrame(raf1); cancelAnimationFrame(raf2); clearTimeout(done); wasOpen.current = was; setOpening(null); };
  }, [open]);
  const [drag, setDrag] = useState<null | { closing: boolean }>(null);
  const total = () => panes.current?.getBoundingClientRect().width ?? 1200;
  const clamp = (w: number) => Math.max(LIST_MIN, Math.min(w, total() - CARD_MIN));
  const set = (w: number) => { savedListW = w; setListW(w); };
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({ closing: false });
  };
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!drag || !panes.current) return;
    const x = e.clientX - panes.current.getBoundingClientRect().left;
    const closing = total() - x < CARD_CLOSE;
    if (closing !== drag.closing) setDrag({ closing });
    set(clamp(x));
  };
  const onPointerUp = () => {
    if (drag?.closing) onClose();
    setDrag(null);
  };
  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 80 : 24;
    if (e.key === "ArrowLeft") { e.preventDefault(); set(clamp(listW - step)); }
    if (e.key === "ArrowRight") { e.preventDefault(); set(clamp(listW + step)); }
    if (e.key === "Home") { e.preventDefault(); set(LIST_MIN); }
    if (e.key === "End") { e.preventDefault(); set(clamp(Infinity)); }
  };
  const handle = (
    <div className={`ci-curtain${drag ? " dragging" : ""}${drag?.closing ? " closing" : ""}`} style={{ left: listW }}
      role="separator" aria-orientation="vertical" aria-label="Resize the insight card" aria-valuenow={Math.round(listW)} tabIndex={0}
      title="Drag to resize the card. Double-click to reset."
      onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={() => setDrag(null)}
      onDoubleClick={() => set(330)} onKeyDown={onKeyDown} data-testid="handle-curtain">
      <span className="grip" aria-hidden="true"><i /><i /><i /></span>
      {drag?.closing && <span className="ci-curtain-hint">Release to close</span>}
    </div>
  );
  const full = total();
  const style = opening === "start" ? { gridTemplateColumns: `${full}px 0px` }
    : opening === "run" ? { gridTemplateColumns: `${listW}px ${full - listW}px`, transition: "grid-template-columns 420ms cubic-bezier(0.22, 1, 0.36, 1)" }
    : { gridTemplateColumns: `${listW}px minmax(0, 1fr)` };
  return { panes, style, handle: opening ? null : handle, dragging: !!drag, opening: !!opening };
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
  const [exporting, setExporting] = useState(false);
  const [picked, setPicked] = useState<Set<string>>(() => new Set(store.digest.selection));
  const selectMode = params.get("view") === "select";
  /* Entering selection: starred insights if any, otherwise everything that can be sent. "keep" (from the digest page) reopens the saved choice. */
  /* Digest: every starred insight (stars can be set on any page), or all new insights if none are starred. */
  const sendable = ORDER.filter((id) => store.insights.some((i) => i.id === id && !i.held && i.status === "new"));
  const starredSendable = ORDER.filter((id) => store.starred.includes(id) && store.insights.some((i) => i.id === id && !i.held && i.status !== "sent"));
  const defaultPick = () => new Set(starredSendable.length ? starredSendable : sendable);
  useEffect(() => {
    if (selectMode) setPicked(params.get("keep") === "1" ? new Set(store.digest.selection) : defaultPick());
  }, [selectMode]); // eslint-disable-line react-hooks/exhaustive-deps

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

  const qs = selecting ? "?view=select" : filter === "new" ? "" : `?f=${filter}`;
  const hrefFor = (id: string) => `/insights/${id}${qs}`;
  const currentId = selectedId;
  const current = store.insights.find((i) => i.id === currentId);
  const guard = (fn: () => void) => { if (store.hold === "applied") setPending(() => fn); else fn(); };
  /* Counts in the filter menus: insights in the current view (New, All, ...) with that value. */
  const inList = all.filter(matchesFilter(filter));
  const competitors = Array.from(new Set(store.insights.map((i) => i.competitor)));
  const franchises = Array.from(new Set(store.insights.map((i) => i.franchise)));
  const clear = () => { setQ(""); setComp(""); setCountry(""); setFr(""); setUrg(""); setStr(""); };
  const closeCard = () => guard(() => nav(`/insights${qs}`));
  /* The page is the Insights Library whichever view (tab) is chosen. */
  const title = "Insights Library";
  const curtain = useCurtain(closeCard, !!current);

  const toggle = (id: string) => setPicked((p) => { const n = new Set(p); if (n.has(id)) n.delete(id); else n.add(id); return n; });
  const allRows = ORDER.map((id) => store.insights.find((i) => i.id === id)).filter((i): i is Insight => !!i);
  const pickedRows = allRows.filter((r) => picked.has(r.id));

  return (
    <div className="ci-ws">
      {selecting ? (
        <SelectStrip picked={pickedRows} total={allRows.length}
          onCancel={() => guard(() => { nav(current ? `/insights/${current.id}` : "/insights"); })}
          onReview={() => guard(() => { store.setSelection(pickedRows.map((r) => r.id)); nav("/digest"); })} />
      ) : (
        /* The digest banner stays on every view (New, All, Urgent, Compliance Review). */
        <DigestStrip onReview={() => guard(() => { store.setSelection(Array.from(defaultPick())); nav("/digest"); })} />
      )}
      {exporting && (
        <ExportDialog
          scope={{ chips: [LIST_FILTERS.find(([f]) => f === filter)?.[1] ?? "All Insights", comp, country && (MARKETS.find(([c]) => c === country)?.[1] ?? country), fr, urg && `${urg} urgency`, str && `${str} evidence`, q.trim() && `"${q.trim()}"`].filter(Boolean) as string[], rows }}
          link={window.location.href}
          onClose={() => setExporting(false)}
          onChangeFilters={() => setExporting(false)}
        />
      )}
      <div ref={curtain.panes} className={`ci-ws-panes${curtain.dragging ? " resizing" : ""}${curtain.opening ? " opening" : ""}`} style={current ? curtain.style : undefined}>
        {current && curtain.handle}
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
                  { key: "competitor", title: "Competitor", allLabel: "All competitors", value: comp, onChange: setComp,
                    options: competitors.map((c) => ({ value: c, label: c, count: inList.filter((i) => i.competitor === c).length })) },
                  { key: "country", title: "Country", allLabel: "All countries", value: country, onChange: setCountry,
                    options: MARKETS.map(([c, n]) => ({ value: c, label: n, count: inList.filter((i) => i.markets.split(", ").includes(c)).length })).filter((o) => o.count > 0) },
                  { key: "franchise", title: "Franchise", allLabel: "All franchises", value: fr, onChange: setFr,
                    options: franchises.map((c) => ({ value: c, label: c, count: inList.filter((i) => i.franchise === c).length })) },
                  { key: "urgency", title: "Urgency", allLabel: "Any urgency", value: urg, onChange: setUrg,
                    options: ["High", "Medium", "Low"].map((v) => ({ value: v, label: v, count: inList.filter((i) => i.urgency === v).length })) },
                  { key: "strength", title: "Strength", allLabel: "Any strength", value: str, onChange: setStr,
                    options: ["Strong", "Moderate", "Weak"].map((v) => ({ value: v, label: v, count: inList.filter((i) => i.strength === v).length })) },
                ]}
              />
              <Dropdown className="a2-dd ci-sort-dd" heading="Sort by" right value={sort} onChange={(v) => setSort(v as SortKey)}
                label={<><Icon d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4" small />Sort</>}
                options={SORT_OPTIONS} testId="dropdown-sort" />
              <button type="button" className="a2-dd ci-sort-dd" onClick={() => setExporting(true)} title="Export this view" aria-label="Export this view" data-testid="button-export">
                <Icon d="M12 4v11M7 10l5 5 5-5M5 20h14" small />{current ? null : "Export"}
              </button>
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
            {!selecting && current && rows.length > 0 && <div className="ci-ws-starbar"><StarAll rows={rows} /></div>}
            {current
              ? rows.map((i) => <ListItem key={i.id} i={i} selected={i.id === currentId} onOpen={() => open(i.id)} starrable={!selecting}
                pick={selecting ? { on: picked.has(i.id), toggle: () => toggle(i.id) } : undefined} />)
              : rows.length > 0 && (
                <div className="ci-ws-table">
                  <div className={`a2-thead${selecting ? " check" : ""}`}>{selecting && <span />}<span className="ci-th-star">{!selecting && <StarAll rows={rows} />}<span>INSIGHT</span></span><span>URGENCY</span><span>STRENGTH OF EVIDENCE</span><span /></div>
                  {rows.map((row) => (
                    <div key={row.id} className={`a2-row ci-ws-trow${row.held ? " held" : ""}${selecting ? " check" : ""}${selecting && picked.has(row.id) ? " picked" : ""}`}
                      onClick={() => (selecting ? !row.held && toggle(row.id) : open(row.id))} data-testid={`row-${row.id}`}>
                      {selecting && (
                        <input type="checkbox" className="a2-check" checked={picked.has(row.id)} disabled={row.held} onChange={() => toggle(row.id)} onClick={(e) => e.stopPropagation()}
                          title={row.held ? "Can be added once the pricing mention has been reviewed" : undefined}
                          aria-label={`Include ${row.competitor}: ${row.title} in the digest`} data-testid={`check-${row.id}`} />
                      )}
                      <div className="ci-title-cell">{!selecting && <StarButton id={row.id} label={`${row.competitor}: ${row.title}`} />}<div><RowTitle row={row} /><p className="a2-row-sub">{row.category} · {row.markets}</p></div></div>
                      <UrgencyLabel urgency={row.urgency} />
                      <StrengthCell strength={row.strength} />
                      {row.held ? (
                        <button type="button" className="a2-btn sm review" onClick={(e) => { e.stopPropagation(); open(row.id); }} data-testid={`button-open-${row.id}`}>Review</button>
                      ) : (
                        <button type="button" className="ci-row-go" aria-label={`View ${row.title}`} onClick={(e) => { e.stopPropagation(); open(row.id); }} data-testid={`button-open-${row.id}`}><Icon d={icons.right} /></button>
                      )}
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

/* Regional sales manager: the same split view as the CI Lead. The dashboard's insights on the left (same franchise, country,
   competitor and sidebar filter), the card on the right. Read-only: no stars, no editing. Insights without a card are listed but inactive. */
export function RsmWorkspace({ selectedId }: { selectedId: string }) {
  const store = useStore();
  const search = useSearch();
  const [, nav] = useLocation();
  const [q, setQ] = useState("");
  const [urg, setUrg] = useState("");
  const [str, setStr] = useState("");
  const [exporting, setExporting] = useState(false);
  const sel = store.dashSel;
  const filter = readDashFilter(search);
  const qs = filter === "new" ? "" : `?f=${filter}`;
  const t = q.trim().toLowerCase();
  const rows = ROWS.filter((r) => inSelection(sel, r)).filter(matchesDashFilter(filter))
    .filter((r) => (!urg || r.urgency === urg) && (!str || r.strength === str))
    .filter((r) => !t || `${r.competitor} ${r.title} ${r.sub}`.toLowerCase().includes(t))
    .sort(DASH_SORTS[store.dashSort]);
  const uniq = (xs: string[]) => Array.from(new Set(xs));
  const inView = ROWS.filter(matchesDashFilter(filter));
  const setSel = (k: "fr" | "country" | "comp") => (v: string) => store.setDashSel({ ...sel, [k]: v });
  const withCard = (id: string) => store.insights.find((i) => i.id === id);
  const current = withCard(selectedId);
  const order = rows.filter((r) => withCard(r.id)).map((r) => r.id);
  if (current && !order.includes(current.id)) order.unshift(current.id);
  const hrefFor = (id: string) => `/insights/${id}${qs}`;
  const closeCard = () => nav(`/dashboard${qs}`);
  const curtain = useCurtain(closeCard, !!current, true);
  const title = filter === "new" ? "New Insights" : filter === "urgent" ? "Urgent Insights" : "All Insights";
  return (
    <div ref={curtain.panes} className={`ci-ws-panes ci-rsm-panes${curtain.dragging ? " resizing" : ""}${curtain.opening ? " opening" : ""}`} style={current ? curtain.style : undefined}>
      {current && curtain.handle}
      <section className={`ci-ws-list${current ? "" : " full"}`} aria-label="Insights list">
        <div className="ci-ws-list-head">
          <div className="ci-ws-list-title"><h1>{title}</h1><span>{rows.length} {rows.length === 1 ? "result" : "results"}</span></div>
          <div className="ci-ws-search-row">
            <label className="ci-ws-search">
              <Icon d={icons.search} small />
              <input type="search" placeholder="Search this list" aria-label="Search this list" value={q} onChange={(e) => setQ(e.target.value)} data-testid="input-list-search" />
            </label>
            {/* Franchise, country and competitor are the dashboard's own filters, so they stay in step with the dashboard. */}
            <FiltersButton
              groups={[
                { key: "competitor", title: "Competitor", allLabel: "All competitors", value: sel.comp, onChange: setSel("comp"),
                  options: uniq(ROWS.map((r) => r.competitor)).map((c) => ({ value: c, label: c, count: inView.filter((r) => r.competitor === c).length })) },
                { key: "country", title: "Country", allLabel: "All countries", value: sel.country, onChange: setSel("country"),
                  options: COUNTRY_NAMES.map(([c]) => ({ value: c, label: countryName(c), count: inView.filter((r) => r.countries.includes(c)).length })) },
                { key: "franchise", title: "Franchise", allLabel: "All franchises", value: sel.fr, onChange: setSel("fr"),
                  options: uniq(ROWS.map((r) => r.franchise)).map((c) => ({ value: c, label: c, count: inView.filter((r) => r.franchise === c).length })) },
                { key: "urgency", title: "Urgency", allLabel: "Any urgency", value: urg, onChange: setUrg,
                  options: ["High", "Medium", "Low"].map((v) => ({ value: v, label: v, count: inView.filter((r) => r.urgency === v).length })) },
                { key: "strength", title: "Strength", allLabel: "Any strength", value: str, onChange: setStr,
                  options: ["Strong", "Moderate", "Weak"].map((v) => ({ value: v, label: v, count: inView.filter((r) => r.strength === v).length })) },
              ]}
            />
            <Dropdown className="a2-dd ci-sort-dd" heading="Sort by" right value={store.dashSort} onChange={(v) => store.setDashSort(v as DashSort)}
              label={<><Icon d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4" small />Sort</>}
              options={DASH_SORT_OPTIONS} testId="dropdown-sort" />
            <button type="button" className="a2-dd ci-sort-dd" onClick={() => setExporting(true)} title="Export this view" aria-label="Export this view" data-testid="button-export">
              <Icon d="M12 4v11M7 10l5 5 5-5M5 20h14" small />{current ? null : "Export"}
            </button>
          </div>
        </div>
        {exporting && (
          <ExportDialog
            scope={{ chips: [sel.fr || "All franchises", sel.country ? countryName(sel.country) : "All countries", sel.comp || "All competitors", title, urg && `${urg} urgency`, str && `${str} evidence`].filter(Boolean) as string[],
              rows: rows.map((r) => withCard(r.id)).filter((i): i is Insight => !!i) }}
            link={window.location.href}
            onClose={() => setExporting(false)}
            onChangeFilters={() => setExporting(false)}
          />
        )}
        <div className="ci-ws-items">
          {rows.length === 0 && (
            <div className="ci-empty">
              <b>No insights match</b>
              <p>Try another search or clear the filters.</p>
              <button type="button" className="a2-btn sm outline" onClick={() => { setQ(""); setUrg(""); setStr(""); store.setDashSel({ fr: "", country: "", comp: "" }); }} data-testid="button-reset-filters">Clear filters</button>
            </div>
          )}
          {rows.map((r) => {
            const ins = withCard(r.id);
            if (ins) return <ListItem key={r.id} i={ins} selected={r.id === selectedId} onOpen={() => nav(hrefFor(r.id))} starrable={false} />;
            return (
              <div key={r.id} className="ci-ws-item ci-ws-item-off" aria-disabled="true" title="No card for this insight yet" data-testid={`row-${r.id}`}>
                <span className={`ci-ws-urg ${r.urgency.toLowerCase()}`}><i />{r.urgency === "High" ? "High urgency" : r.urgency}</span>
                <b>{r.competitor}: {r.title}</b>
                <span className="ci-ws-sub">{r.sub}</span>
                <span className="ci-ws-meta">{r.strength} · no card yet</span>
              </div>
            );
          })}
        </div>
      </section>
      {current && (
        <section className="ci-ws-card" aria-label="Insight card">
          <CardBody key={current.id} ins={current} autoSend={new URLSearchParams(search).get("send") === "1"} guard={(fn) => fn()}
            pane={{ order, hrefFor, onClose: closeCard }} />
        </section>
      )}
    </div>
  );
}
