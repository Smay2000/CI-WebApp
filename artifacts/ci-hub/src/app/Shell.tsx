import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Link, useLocation, useSearch } from "wouter";
import { BrandMark, Icon, icons, solarNav } from "@/a2/_shared/Shell";
import { ROLES, useStore, type Role } from "@/store/store";
import { MARKETS, ORDER } from "@/store/content";
import { inSelection, matchesDashFilter, readDashFilter, ROWS } from "./dashData";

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
  const { insights, role } = useStore();
  const newCount = insights.filter((i) => i.status === "new").length;
  const active = loc.startsWith("/landscape") ? "landscape" : loc.startsWith("/health") ? "health" : loc.startsWith("/insights") || loc.startsWith("/digest") ? "library" : "";
  return (
    <aside className="a2-rail" aria-label="Main navigation">
      <Link href={role === "rsm" ? "/dashboard" : "/insights"} className="a2-brand" data-testid="link-home">
        <BrandMark />
        <div><b>CI Hub</b><small>Endoscopy EMEA</small></div>
      </Link>
      {role === "rsm" ? (
        <nav className="a2-nav">
          <Link href="/dashboard" className="a2-nav-item active" data-testid="nav-dashboard">
            <Icon d={icons.landscape} /><span>Dashboard</span>
          </Link>
        </nav>
      ) : (
      <nav className="a2-nav">
        <Link href="/insights" className={`a2-nav-item${active === "library" ? " active" : ""}`} data-testid="nav-library">
          <Icon d={icons.library} /><span>Insights Library</span>
          {newCount > 0 && <span className="a2-nav-badge">{newCount}</span>}
        </Link>
        <span className="a2-nav-item ci-nav-off" aria-disabled="true" data-testid="nav-landscape">
          <Icon d={icons.landscape} /><span>Competitive Landscape</span>
        </span>
        <span className="a2-nav-item ci-nav-off" aria-disabled="true" data-testid="nav-health">
          <Icon d={icons.health} /><span>Process Health</span>
        </span>
      </nav>
      )}
      <UserMenu />
    </aside>
  );
}

function UserMenu() {
  const { role, setRole } = useStore();
  const [open, setOpen] = useState(false);
  const [notif, setNotif] = useState(false);
  const [, nav] = useLocation();
  const ref = useOutside(open, () => setOpen(false));
  const me = ROLES[role ?? "ci-lead"];
  const pick = (r: Role) => { setOpen(false); if (r !== role) { setRole(r); nav(r === "rsm" ? "/dashboard" : "/insights"); } };
  const signOut = () => { setOpen(false); setRole(null); nav("/insights"); };
  return (
    <div className="ci-user-wrap" ref={ref}>
      {open && (
        <div className="ci-user-menu" role="menu" data-testid="menu-user">
          <div className="ci-user-menu-head">
            <span className="a2-avatar" aria-hidden="true">{me.initials}</span>
            <div><b>{me.name}</b><small>{me.sub}</small></div>
          </div>
          <p className="ci-menu-h">SWITCH VIEW</p>
          {(Object.keys(ROLES) as Role[]).map((r) => (
            <button key={r} type="button" role="menuitemradio" aria-checked={role === r} className={`ci-role-opt${role === r ? " on" : ""}`}
              onClick={() => pick(r)} data-testid={`role-${r}`}>
              <span><b>{ROLES[r].name}</b><small>{ROLES[r].blurb}</small></span>
              {role === r && <Icon d={icons.check} small />}
            </button>
          ))}
          <div className="ci-user-menu-sep" />
          <button type="button" className="ci-user-link" onClick={() => { setOpen(false); setNotif(true); }} data-testid="button-notifications">Notification settings</button>
          <button type="button" className="ci-user-link" onClick={signOut} data-testid="button-switch-user">Sign in as a different user</button>
          <button type="button" className="ci-user-link" onClick={signOut} data-testid="button-sign-out">Sign out</button>
        </div>
      )}
      <button type="button" className={`a2-user ci-user-btn${open ? " open" : ""}`} onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-haspopup="menu" data-testid="button-user">
        <span className="a2-avatar" aria-hidden="true">{me.initials}</span>
        <div><b>{me.name}</b><small>{me.sub}</small></div>
      </button>
      {notif && <NotificationSettings onClose={() => setNotif(false)} />}
    </div>
  );
}

function NotificationSettings({ onClose }: { onClose: () => void }) {
  const { notify, setNotify, role } = useStore();
  const [draft, setDraft] = useState(notify);
  const items: [keyof typeof notify, string, string][] = [
    ["urgent", "Urgent insights", role === "rsm" ? "Email me when a high-urgency insight affects my markets" : "Email me when a new high-urgency insight is created"],
    ["digest", "Weekly digest", "Get the weekly digest by email"],
    ["weekly", "Monday summary", "A short summary of last week's activity every Monday"],
  ];
  return (
    <Modal>
      <div className="a2-modal" role="dialog" aria-modal="true" aria-labelledby="ci-notif-title" data-testid="dialog-notifications">
        <h3 id="ci-notif-title">Notification settings</h3>
        <p>Choose which emails you get from CI Hub.</p>
        <div className="ci-notif-list">
          {items.map(([k, label, note]) => (
            <label key={k} className="ci-notif-row">
              <span><b>{label}</b><small>{note}</small></span>
              <input type="checkbox" className="ci-switch" checked={draft[k]} onChange={(e) => setDraft({ ...draft, [k]: e.target.checked })} data-testid={`switch-${k}`} />
            </label>
          ))}
        </div>
        <div className="a2-modal-acts">
          <button type="button" className="a2-btn sm primary" onClick={() => { setNotify(draft); onClose(); }} data-testid="button-save-notifications">Save</button>
          <span className="a2-flex" />
          <button type="button" className="a2-link plain" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </Modal>
  );
}

export function LoginPage() {
  const { setRole } = useStore();
  const [pick, setPick] = useState<Role>("ci-lead");
  return (
    <div className="ci-login">
      <div className="ci-login-card">
        <div className="ci-login-stripe" aria-hidden="true" />
        <div className="ci-login-brand">
          <BrandMark />
          <div><b>CI Hub</b><small>Endoscopy EMEA</small></div>
        </div>
        <h1>Sign in</h1>
        <p className="ci-login-sub">Choose how you want to use CI Hub today.</p>
        <div className="ci-login-roles" role="radiogroup" aria-label="Sign in as">
          {(Object.keys(ROLES) as Role[]).map((r) => (
            <button key={r} type="button" role="radio" aria-checked={pick === r} className={`ci-login-role${pick === r ? " on" : ""}`}
              onClick={() => setPick(r)} onDoubleClick={() => setRole(r)} data-testid={`login-${r}`}>
              <span className="a2-avatar" aria-hidden="true">{ROLES[r].initials}</span>
              <span><b>{ROLES[r].name}</b><small>{ROLES[r].sub}</small><em>{ROLES[r].blurb}</em></span>
              <span className="ci-login-radio" aria-hidden="true">{pick === r && <Icon d={icons.check} small />}</span>
            </button>
          ))}
        </div>
        <button type="button" className="a2-btn primary wide" onClick={() => setRole(pick)} data-testid="button-sign-in">
          Sign in as {ROLES[pick].name} <Icon d={icons.arrowRight} small />
        </button>
        <p className="ci-login-foot">Illustrative data · demo sign-in, no password needed</p>
      </div>
    </div>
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

/* Search, shown at the top right of the dark page header. */
export function HeaderTools() {
  return (
    <div className="ci-head-tools">
      <Search />
    </div>
  );
}

/* CI Lead frame: dark top bar with the section tabs, dark sidebar with the library filters. */
function LeadShell({ children }: { children: ReactNode }) {
  const [loc] = useLocation();
  const search = useSearch();
  const { insights } = useStore();
  const onLibrary = loc.startsWith("/insights") && new URLSearchParams(search).get("view") !== "select";
  const filter = new URLSearchParams(search).get("f") ?? "new";
  const counts: Record<string, number> = {
    all: insights.length,
    new: insights.filter((i) => i.status === "new" || i.held).length,
    urgent: insights.filter((i) => i.urgency === "High" && i.status !== "sent").length,
    hold: insights.filter((i) => i.held).length,
  };
  /* With a card open, switching section keeps the card view: the same card if it belongs to the section, else the section's first insight. */
  const openId = onLibrary ? loc.match(/^\/insights\/([^/?]+)/)?.[1] : undefined;
  const inSection = (f: string, id: string) => {
    const i = insights.find((x) => x.id === id);
    return !!i && (f === "new" ? i.status === "new" || !!i.held : f === "urgent" ? i.urgency === "High" && i.status !== "sent" : f === "hold" ? !!i.held : true);
  };
  const hrefFor = (f: string) => {
    const qs = f === "new" ? "" : `?f=${f}`;
    if (!openId) return `/insights${qs}`;
    const id = inSection(f, openId) ? openId : ORDER.find((x) => inSection(f, x));
    return id ? `/insights/${id}${qs}` : `/insights${qs}`;
  };
  const items: [string, string, string][] = [
    /* All Insights is listed first, but New Insights is still the landing view (plain /insights). */
    ["all", "All Insights", icons.library],
    ["new", "New Insights", "M4 13h4.5l1.5 3h4l1.5-3H20M6.5 5h11L20 13v6H4v-6z"],
    ["urgent", "Urgent Insights", icons.flag],
    ["hold", "Compliance Review", icons.check],
  ];
  return (
    <div className="ci-frame">
      <div className="a2 ci-lead">
        <header className="ci-topbar">
          <Link href="/insights" className="ci-top-brand" data-testid="link-home"><BrandMark /><b>CI Hub</b><span className="ci-top-sub">Endoscopy EMEA</span></Link>
          <span className="a2-flex" />
          <nav className="ci-app-switch" aria-label="Switch between the demo apps">
            <span className="on" aria-current="page">CI Hub</span>
            <a href="https://ci-field-agent-demo.vercel.app" data-testid="link-field-agent">Field agent<Icon d={icons.arrowRight} small /></a>
          </nav>
        </header>
        <div className="ci-lead-body">
          <aside className="ci-side" aria-label="Sections">
            <p className="ci-side-h first">SECTIONS</p>
            <nav className="ci-side-nav">
              <Link href="/insights" className="ci-side-parent" data-testid="side-library"><Icon d={solarNav.libraryNav} /><span>Insights Library</span></Link>
              {/* The library's views sit under it as sub-categories, like a shop's category menu. */}
              <div className="ci-side-sub" role="group" aria-label="Insight views">
                {items.map(([f, label]) => (
                  <Link key={f} href={hrefFor(f)} className={onLibrary && filter === f ? "on" : ""} aria-current={onLibrary && filter === f ? "page" : undefined} data-testid={`nav-${f}`}>
                    <span>{label}</span><em className={f === "urgent" ? "urgent" : ""}>{counts[f]}</em>
                  </Link>
                ))}
              </div>
              <span className="off" aria-disabled="true" data-testid="side-landscape"><Icon d={icons.landscape} small /><span>Competitive Landscape</span></span>
              <span className="off" aria-disabled="true" data-testid="side-health"><Icon d={icons.health} small /><span>Process Health</span></span>
            </nav>
            <span className="a2-flex" />
            <UserMenu />
          </aside>
          <div className="ci-lead-main">{children}</div>
        </div>
      </div>
    </div>
  );
}

/* Regional sales manager frame (wireframe A2 · 7): same top bar and dark sidebar, with the dashboard filters. */
function RsmShell({ children }: { children: ReactNode }) {
  const [loc] = useLocation();
  const search = useSearch();
  const { dashSel } = useStore();
  const onDash = loc.startsWith("/dashboard") || loc.startsWith("/insights");
  const filter = readDashFilter(search);
  const picked = ROWS.filter((r) => inSelection(dashSel, r));
  /* Same order as the CI Lead: All Insights first, New Insights is the landing view. */
  const items: [string, string, string][] = [
    ["all", "All Insights", icons.library],
    ["new", "New Insights", icons.spark],
  ];
  return (
    <div className="ci-frame">
      <div className="a2 ci-lead">
        <header className="ci-topbar">
          <Link href="/dashboard" className="ci-top-brand" data-testid="link-home"><BrandMark /><b>CI Hub</b><span className="ci-top-sub">Endoscopy EMEA</span></Link>
          <span className="a2-flex" />
          <nav className="ci-app-switch" aria-label="Switch between the demo apps">
            <span className="on" aria-current="page">CI Hub</span>
            <a href="https://ci-field-agent-demo.vercel.app" data-testid="link-field-agent">Field agent<Icon d={icons.arrowRight} small /></a>
          </nav>
        </header>
        <div className="ci-lead-body">
          <aside className="ci-side" aria-label="Sections">
            <p className="ci-side-h first">SECTIONS</p>
            <nav className="ci-side-nav">
              <Link href="/dashboard" className="ci-side-parent" data-testid="side-dashboard"><Icon d={solarNav.dashboardNav} /><span>Your Dashboard</span></Link>
              {/* The dashboard's views sit under it as sub-categories, as in the CI Lead sidebar. */}
              <div className="ci-side-sub" role="group" aria-label="Insight views">
                {items.map(([f, label]) => (
                  <Link key={f} href={f === "new" ? "/dashboard" : `/dashboard?f=${f}`} className={onDash && filter === f ? "on" : ""} aria-current={onDash && filter === f ? "page" : undefined} data-testid={`nav-${f}`}>
                    <span>{label}</span><em>{picked.filter(matchesDashFilter(f as "all" | "new" | "urgent")).length}</em>
                  </Link>
                ))}
              </div>
            </nav>
            <span className="a2-flex" />
            <UserMenu />
          </aside>
          <div className="ci-lead-main">{children}</div>
        </div>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { role } = useStore();
  if (role === "ci-lead") return <LeadShell>{children}</LeadShell>;
  if (role === "rsm") return <RsmShell>{children}</RsmShell>;
  return (
    <div className="ci-frame">
      <div className="a2">
        <LeftRail />
        <div className="a2-main">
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
