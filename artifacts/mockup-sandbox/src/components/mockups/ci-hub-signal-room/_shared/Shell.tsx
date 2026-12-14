import type { ReactNode } from "react";
import { week } from "./data";

export function Icon({ d, small }: { d: ReactNode; small?: boolean }) {
  return (
    <svg className={small ? "sr-ic s" : "sr-ic"} viewBox="0 0 24 24" aria-hidden="true">
      {d}
    </svg>
  );
}

export const icons = {
  layers: (<><path d="M12 3 3 7.5l9 4.5 9-4.5L12 3Z" /><path d="m3 12 9 4.5 9-4.5" /><path d="m3 16.5 9 4.5 9-4.5" /></>),
  grid: (<><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></>),
  pulse: <path d="M3 12h4l3-7 4 14 3-7h4" />,
  globe: (<><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.8 3 2.8 15 0 18M12 3c-2.8 3-2.8 15 0 18" /></>),
  chevron: <path d="m6 9 6 6 6-6" />,
  search: (<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></>),
  spark: <path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" />,
  flag: (<><path d="M5 21V4" /><path d="M5 4h12l-2.5 4L17 12H5" /></>),
  mail: (<><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>),
  send: <path d="M4 12 20 4l-6 16-3-7-7-1Z" />,
  user: (<><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></>),
  info: (<><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 8h.01" /></>),
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  left: <path d="M15 6l-6 6 6 6" />,
  right: <path d="M9 6l6 6-6 6" />,
  up: <path d="m6 15 6-6 6 6" />,
  pencil: <path d="M4 20h4L19 9l-4-4L4 16v4Z" />,
  lock: (<><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /></>),
  plus: <path d="M12 5v14M5 12h14" />,
};

function BrandMark() {
  return (
    <svg viewBox="0 0 28 28" width="28" height="28" fill="none" aria-hidden="true">
      <defs>
        <linearGradient id="sr-mark" x1="0" y1="0" x2="28" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="var(--sr-teal-bright)" />
          <stop offset="1" stopColor="var(--sr-violet)" />
        </linearGradient>
      </defs>
      <circle cx="14" cy="14" r="11" stroke="url(#sr-mark)" strokeOpacity="0.45" strokeWidth="1.2" />
      <circle cx="14" cy="14" r="6" stroke="url(#sr-mark)" strokeWidth="1.5" />
      <circle cx="14" cy="14" r="2" fill="#fff" />
    </svg>
  );
}

export function Rail({ active = "library" }: { active?: "library" | "landscape" | "health" }) {
  return (
    <aside className="sr-rail">
      <div className="sr-brand">
        <BrandMark />
        <span><b>CI Hub</b><small>Endoscopy EMEA</small></span>
      </div>
      <nav className="sr-nav" aria-label="Main">
        <a className={active === "library" ? "on" : ""} href="#"><Icon d={icons.layers} />Insights Library<em>3</em></a>
        <a className={active === "landscape" ? "on" : ""} href="#"><Icon d={icons.grid} />Landscape</a>
        <a className={active === "health" ? "on" : ""} href="#"><Icon d={icons.pulse} />Health dashboard</a>
      </nav>
      <div className="sr-intake">
        <small>Signals this week</small>
        <b>{week.signals}</b>
        <div><i style={{ flex: week.field, background: "var(--sr-teal-bright)" }} /><i style={{ flex: week.online, background: "var(--sr-online)" }} /></div>
        <p><span>{week.field} field</span><span>{week.online} online</span></p>
      </div>
      <div className="sr-who">
        <i>CL</i>
        <span><b>CI Lead</b><small>Upstream EMEA Marketing</small></span>
      </div>
    </aside>
  );
}

export function TopBar({ search = "Search insights and competitors" }: { search?: string }) {
  return (
    <header className="sr-top">
      <button className="sr-scope" type="button"><Icon d={icons.globe} />All EMEA<Icon d={icons.chevron} small /></button>
      <span className="sr-role">CI Lead view</span>
      <label className="sr-find">
        <Icon d={icons.search} />
        <input placeholder={search} aria-label={search} />
      </label>
      <span className="sr-stamp"><i className="sr-lamp" />Analysis updated today, 06:00</span>
      <span className="sr-demo"><Icon d={icons.info} small />Illustrative data</span>
    </header>
  );
}

export function AiTag({ children }: { children: ReactNode }) {
  return <span className="sr-aitag"><Icon d={icons.spark} small />{children}</span>;
}

export function Meter({ level, settle = 0 }: { level: number; settle?: number }) {
  return (
    <span className="sr-segs" aria-hidden="true">
      {[1, 2, 3].map((n) => (
        <i key={n} className={n <= level ? "f" : ""} style={n <= level ? { animationDelay: `${settle + n * 0.12}s` } : undefined} />
      ))}
    </span>
  );
}
