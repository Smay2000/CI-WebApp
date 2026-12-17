import type { ReactNode } from "react";
import type { Urgency } from "./data";
import { SOLAR_BY_PATH, solarNav } from "./solarIcons";

export { solarNav };

export const icons = {
  library: "M4 6.5L12 3l8 3.5-8 3.5L4 6.5zM4 12l8 3.5 8-3.5M4 17.5L12 21l8-3.5",
  landscape: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z",
  health: "M3 12h4l2.5-6 4 12 2.5-6H21",
  globe: "M12 21a9 9 0 100-18 9 9 0 000 18zM3.6 9h16.8M3.6 15h16.8M12 3a13.5 13.5 0 010 18M12 3a13.5 13.5 0 000 18",
  search: "M11 19a8 8 0 100-16 8 8 0 000 16zM21 21l-4.3-4.3",
  down: "M6 9l6 6 6-6",
  left: "M15 18l-6-6 6-6",
  right: "M9 6l6 6-6 6",
  arrowRight: "M5 12h14M13 6l6 6-6 6",
  arrowLeft: "M19 12H5M11 18l-6-6 6-6",
  close: "M6 6l12 12M18 6L6 18",
  send: "M21 3L10 14M21 3l-6.5 18-3.5-7.5L3 10 21 3z",
  sliders: "M4 7h10M18 7h2M4 17h4M12 17h8M14 4v6M8 14v6",
  flag: "M5 3v18M5 4h11l-2 4.5L16 13H5",
  spark: "M12 3l1.6 4.4L18 9l-4.4 1.6L12 15l-1.6-4.4L6 9l4.4-1.6L12 3z",
  pencil: "M4 20h4l10.5-10.5-4-4L4 16v4zM13.5 6.5l4 4",
  check: "M5 12.5l4.5 4.5L19 7",
};

export function Icon({ d, small }: { d: string; small?: boolean }) {
  /* Solar replacement, when there is one: either mapped from the original path or passed in as markup. */
  const solar = d.startsWith("<") ? d : SOLAR_BY_PATH[d];
  if (solar) {
    return <svg className={`a2-ic solar${small ? " sm" : ""}`} viewBox="0 0 24 24" aria-hidden="true" dangerouslySetInnerHTML={{ __html: solar }} />;
  }
  return (
    <svg className={`a2-ic${small ? " sm" : ""}`} viewBox="0 0 24 24" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}

export function BrandMark() {
  return (
    <span className="a2-brand-mark" aria-hidden="true">
      {/* Signals converging into one insight */}
      <svg width="30" height="30" viewBox="0 0 32 32">
        <defs><linearGradient id="ci-mark-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#00A3AD" /><stop offset="1" stopColor="#003C71" /></linearGradient></defs>
        <rect width="32" height="32" rx="9" fill="url(#ci-mark-g)" />
        <path d="M7 9.5c6 0 9 2.5 12 6.5M7 16h12M7 22.5c6 0 9-2.5 12-6.5" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" opacity="0.75" />
        <circle cx="22" cy="16" r="3.6" fill="#fff" />
      </svg>
    </span>
  );
}

export function StrengthRings({ size = 26, onDark = true }: { size?: number; onDark?: boolean }) {
  const stroke = onDark ? "#7FE3E9" : "#0A2A52";
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true">
      <circle cx="14" cy="14" r="11" stroke={stroke} strokeWidth="1.6" opacity="0.45" />
      <circle cx="14" cy="14" r="7.5" stroke={stroke} strokeWidth="1.7" opacity="0.75" />
      <circle cx="14" cy="14" r="4" stroke={stroke} strokeWidth="1.8" />
      <circle cx="14" cy="14" r="1.5" fill={stroke} />
    </svg>
  );
}

export function UrgencyLabel({ urgency }: { urgency: Urgency }) {
  const cls = urgency.toLowerCase();
  return (
    <span className={`a2-urg ${cls}`}>
      <i className="a2-urg-dot" aria-hidden="true" />
      {urgency}
    </span>
  );
}

export function AiChip({ children, soft }: { children: ReactNode; soft?: boolean }) {
  return (
    <span className={`a2-ai-chip${soft ? " soft" : ""}`}>
      {!soft && <Icon d={icons.spark} small />}
      {children}
    </span>
  );
}

export function LeftRail({ active = "library" }: { active?: "library" | "landscape" | "health" }) {
  return (
    <aside className="a2-rail" aria-label="Main navigation">
      <div className="a2-brand">
        <BrandMark />
        <div>
          <b>CI Hub</b>
          <small>Endoscopy EMEA</small>
        </div>
      </div>

      <nav className="a2-nav">
        <button type="button" className={`a2-nav-item${active === "library" ? " active" : ""}`}>
          <Icon d={icons.library} />
          <span>Insights Library</span>
          <span className="a2-nav-badge">3</span>
        </button>
        <button type="button" className={`a2-nav-item${active === "landscape" ? " active" : ""}`}>
          <Icon d={icons.landscape} />
          <span>Competitive Landscape</span>
        </button>
        <button type="button" className={`a2-nav-item${active === "health" ? " active" : ""}`}>
          <Icon d={icons.health} />
          <span>Competitive Health</span>
        </button>
      </nav>

      <div className="a2-user">
        <span className="a2-avatar" aria-hidden="true">CL</span>
        <div>
          <b>CI Lead</b>
          <small>Upstream EMEA Marketing</small>
        </div>
      </div>
    </aside>
  );
}

export function TopBar() {
  return (
    <header className="a2-topbar">
      <button type="button" className="a2-pill-btn">
        <Icon d={icons.globe} small />
        <span>All EMEA</span>
        <Icon d={icons.down} small />
      </button>
      <span className="a2-role-pill">CI Lead view</span>
      <label className="a2-search">
        <Icon d={icons.search} small />
        <input type="search" placeholder="Search insights and competitors" aria-label="Search insights and competitors" />
      </label>
      <span className="a2-flex" />
      <span className="a2-updated">
        <i className="a2-cyan-dot" aria-hidden="true" />
        Analysis updated today, 06:00
      </span>
      <span className="a2-demo-tag">Illustrative data</span>
    </header>
  );
}

export function AppShell({ children, active = "library" }: { children: ReactNode; active?: "library" | "landscape" | "health" }) {
  return (
    <div className="a2">
      <LeftRail active={active} />
      <div className="a2-main">
        <TopBar />
        {children}
      </div>
    </div>
  );
}
