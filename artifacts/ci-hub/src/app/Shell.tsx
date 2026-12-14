import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { BrandMark, Icon, icons } from "@/a2/_shared/Shell";
import { useStore } from "@/store/store";
import { MARKETS } from "@/store/content";

export function useOutside(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(close);
  closeRef.current = close;
  useEffect(() => {
    if (!open) return;
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) closeRef.current(); };
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") closeRef.current(); };
    document.addEventListener("mousedown", h);
    document.addEventListener("keydown", k);
    return () => { document.removeEventListener("mousedown", h); document.removeEventListener("keydown", k); };
  }, [open]);
  return ref;
}

export interface Opt { value: string; label: string; count?: number }

/* Dropdown in the A2 style, used for filters, market and digest settings. */
export function Dropdown({
  label, value, options, onChange, heading, className = "a2-dd", right, allLabel, testId,
}: {
  label: ReactNode; value: string; options: Opt[]; onChange: (v: string) => void; heading?: string;
  className?: string; right?: boolean; allLabel?: string; testId?: string;
}) {
  const [open, setOpen] = useState(false);
  const ref = useOutside(open, () => setOpen(false));
  const pick = (v: string) => { onChange(v); setOpen(false); };
  const active = allLabel !== undefined && value !== "";
  return (
    <div className="ci-dd-wrap" ref={ref}>
      <button type="button" className={`${className}${active ? " on" : ""}`} onClick={() => setOpen((o) => !o)} aria-expanded={open} data-testid={testId}>
        {label} <Icon d={icons.down} small />
      </button>
      {open && (
        <div className={`ci-menu${right ? " right" : ""}`} role="menu">
          {heading && <p className="ci-menu-h">{heading}</p>}
          {allLabel !== undefined && (
            <button type="button" className={value === "" ? "on" : ""} onClick={() => pick("")}>
              <span className="tick">{value === "" && <Icon d={icons.check} small />}</span>{allLabel}
            </button>
          )}
          {options.map((o) => (
            <button key={o.value} type="button" className={value === o.value ? "on" : ""} onClick={() => pick(o.value)} data-testid={`option-${o.value}`}>
              <span className="tick">{value === o.value && <Icon d={icons.check} small />}</span>
              {o.label}
              {o.count !== undefined && <span className="cnt">{o.count}</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function LeftRail() {
  const [loc] = useLocation();
  const { insights } = useStore();
  const newCount = insights.filter((i) => i.status === "new").length;
  const active = loc.startsWith("/landscape") ? "landscape" : loc.startsWith("/health") ? "health" : loc.startsWith("/insights") || loc.startsWith("/digest") ? "library" : "";
  return (
    <aside className="a2-rail" aria-label="Main navigation">
      <Link href="/insights" className="a2-brand" data-testid="link-home">
        <BrandMark />
        <div><b>CI Hub</b><small>Endoscopy EMEA</small></div>
      </Link>
      <nav className="a2-nav">
        <Link href="/insights" className={`a2-nav-item${active === "library" ? " active" : ""}`} data-testid="nav-library">
          <Icon d={icons.library} /><span>Insights Library</span>
          {newCount > 0 && <span className="a2-nav-badge">{newCount}</span>}
        </Link>
        <Link href="/landscape" className={`a2-nav-item${active === "landscape" ? " active" : ""}`} data-testid="nav-landscape">
          <Icon d={icons.landscape} /><span>Landscape</span>
        </Link>
        <Link href="/health" className={`a2-nav-item${active === "health" ? " active" : ""}`} data-testid="nav-health">
          <Icon d={icons.health} /><span>Health dashboard</span>
        </Link>
      </nav>
      <div className="a2-user">
        <span className="a2-avatar" aria-hidden="true">CL</span>
        <div><b>CI Lead</b><small>Upstream EMEA Marketing</small></div>
      </div>
    </aside>
  );
}

function Search() {
  const { insights } = useStore();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [, nav] = useLocation();
  const ref = useOutside(open, () => setOpen(false));
  const results = useMemo(() => {
    const t = q.trim().toLowerCase();
    if (!t) return [];
    return insights.filter((i) =>
      [i.competitor, i.title, i.cardTitle, i.category, i.markets, i.franchise].join(" ").toLowerCase().includes(t),
    );
  }, [q, insights]);
  const go = (id: string) => { setOpen(false); setQ(""); nav(`/insights/${id}`); };
  return (
    <div className="ci-search-wrap" ref={ref}>
      <label className="a2-search">
        <Icon d={icons.search} small />
        <input
          type="search" placeholder="Search insights and competitors" aria-label="Search insights and competitors" value={q}
          data-testid="input-search"
          onChange={(e) => { setQ(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => { if (e.key === "Enter" && results[0]) go(results[0].id); }}
        />
      </label>
      {open && q.trim() && (
        <div className="ci-menu ci-results" role="listbox">
          <p className="ci-menu-h">{results.length} {results.length === 1 ? "insight" : "insights"}</p>
          {results.length === 0 && <p className="ci-menu-note">Nothing matches "{q}". Try a competitor, market code or topic.</p>}
          {results.map((r) => (
            <a key={r.id} href={`/insights/${r.id}`} onClick={(e) => { e.preventDefault(); go(r.id); }} data-testid={`result-${r.id}`}>
              <span><span className="a2-row-comp">{r.competitor}: </span><b style={{ fontWeight: 600 }}>{r.title}</b></span>
              <small>{r.category} · {r.markets} · {r.urgency} urgency</small>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

export function marketLabel(m: string) {
  return m === "All EMEA" ? "All EMEA" : MARKETS.find(([c]) => c === m)?.[1] ?? m;
}

function TopBar() {
  const { market, setMarket } = useStore();
  return (
    <header className="a2-topbar">
      <Dropdown
        className="a2-pill-btn"
        label={<><Icon d={icons.globe} small /><span>{marketLabel(market)}</span></>}
        heading="Market"
        value={market}
        options={[{ value: "All EMEA", label: "All EMEA" }, ...MARKETS.map(([c, n]) => ({ value: c, label: n }))]}
        onChange={setMarket}
        testId="button-market"
      />
      <span className="a2-role-pill">CI Lead view</span>
      <Search />
      <span className="a2-flex" />
      <span className="a2-updated"><i className="a2-cyan-dot" aria-hidden="true" />Analysis updated today, 06:00</span>
      <span className="a2-demo-tag">Illustrative data</span>
    </header>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <div className="ci-frame">
      <div className="a2">
        <LeftRail />
        <div className="a2-main">
          <TopBar />
          {children}
        </div>
      </div>
    </div>
  );
}

export function Modal({ children, top }: { children: ReactNode; top?: boolean }) {
  return (
    <div className="ci-layer" style={{ zIndex: 70 }}>
      <div className={`a2-modal-layer${top ? " top" : ""}`}>{children}</div>
    </div>
  );
}
