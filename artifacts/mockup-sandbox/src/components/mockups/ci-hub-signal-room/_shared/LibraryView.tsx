import { useState } from "react";
import { AiTag, Icon, icons, Meter, Rail, TopBar } from "./Shell";
import { insights, nodeY, signals, strengthLevel, urgencyLevel, week, type Insight } from "./data";

const NODE_X = 374;

const curve = (x: number, y: number, ny: number) => {
  const mx = Math.round(x + (NODE_X - x) * 0.55);
  return `M${x} ${y}C${mx} ${y} ${mx} ${ny} ${NODE_X} ${ny}`;
};
const arriveDelay = (x: number) => ((x - 40) / 290) * 0.9;

const lineStyle = (ins: Insight) =>
  ins.urgency === "High" ? { opacity: 0.95, w: 1.25 } : ins.urgency === "Medium" ? { opacity: 0.5, w: 1 } : { opacity: 0.32, w: 1 };
const dotOpacity = (ins: Insight, kind: "field" | "online") =>
  ins.urgency === "High" ? 1 : ins.urgency === "Medium" ? (kind === "field" ? 0.75 : 0.8) : 0.62;

function SignalPicture({ focus }: { focus: number | null }) {
  return (
    <svg className={`sr-fsvg${focus !== null ? " focus" : ""}`} viewBox="0 0 400 600" role="img" aria-label="46 signals across the week, each linked to one of six insights">
      <defs>
        <linearGradient id="sr-f-g" gradientUnits="userSpaceOnUse" x1="30" y1="0" x2={NODE_X} y2="0">
          <stop offset="0" stopColor="#62e8ef" stopOpacity="0.2" />
          <stop offset="0.55" stopColor="#6fb8ff" stopOpacity="0.6" />
          <stop offset="1" stopColor="#b98cff" stopOpacity="0.85" />
        </linearGradient>
        <radialGradient id="sr-f-n">
          <stop offset="0" stopColor="#b45cff" stopOpacity="0.38" />
          <stop offset="1" stopColor="#8800cc" stopOpacity="0" />
        </radialGradient>
        <filter id="sr-f-b" x="-300%" y="-300%" width="700%" height="700%">
          <feGaussianBlur stdDeviation="3" />
        </filter>
      </defs>

      {/* day grid */}
      <g stroke="rgba(160,180,235,0.1)" strokeDasharray="2 6">
        {week.days.map((_, i) => <path key={i} d={`M${46 + i * 46} 38V586`} />)}
      </g>
      <g fill="var(--sr-text-3)" fontSize="11.5" textAnchor="middle">
        {week.days.map((d, i) => <text key={d} x={46 + i * 46} y="24">{d}</text>)}
      </g>

      {insights.map((ins, gi) => {
        const ny = nodeY[gi];
        const own = signals.filter((s) => s.to.length === 1 && s.to[0] === gi);
        const shared = signals.filter((s) => s.to.length > 1 && s.to.includes(gi));
        const ls = lineStyle(ins);
        const r = 3.5 + 1.7 * (urgencyLevel[ins.urgency] + strengthLevel[ins.strength]);
        const urgent = ins.urgency === "High";
        return (
          <g key={ins.id} className={`grp${focus === gi ? " on" : ""}`}>
            <g fill="none" stroke="url(#sr-f-g)">
              {own.map((s, i) => (
                <path key={i} className="ln" d={curve(s.x, s.y, ny)} pathLength={1} strokeWidth={ls.w} opacity={ls.opacity} style={{ animationDelay: `${arriveDelay(s.x) + 0.35}s` }} />
              ))}
              {shared.map((s, i) => (
                <path key={`s${i}`} className="ln" d={curve(s.x, s.y, ny)} pathLength={1} strokeWidth={1.2} opacity={0.9} style={{ animationDelay: `${arriveDelay(s.x) + 0.35}s` }} />
              ))}
            </g>
            {urgent && (
              <g fill="#62e8ef" filter="url(#sr-f-b)">
                {own.filter((s) => s.kind === "field").map((s, i) => (
                  <circle key={i} className="dot" cx={s.x} cy={s.y} r="3.2" opacity="0.76" style={{ animationDelay: `${arriveDelay(s.x)}s` }} />
                ))}
              </g>
            )}
            {own.map((s, i) =>
              s.kind === "field" ? (
                <circle key={i} className="dot" cx={s.x} cy={s.y} r="3" fill="#62e8ef" opacity={dotOpacity(ins, "field")} style={{ animationDelay: `${arriveDelay(s.x)}s` }} />
              ) : (
                <circle key={i} className="dot" cx={s.x} cy={s.y} r="3" fill="#080d1a" stroke="var(--sr-online)" strokeWidth="1.5" opacity={dotOpacity(ins, "online")} style={{ animationDelay: `${arriveDelay(s.x)}s` }} />
              ),
            )}
            <g className="node" style={{ animationDelay: "1.2s" }}>
              <circle cx={NODE_X} cy={ny} r={Math.round(r * 2.6)} fill="url(#sr-f-n)" opacity={urgent ? 1 : ins.urgency === "Medium" ? 0.7 : 0.5} />
              {urgent && <circle cx={NODE_X} cy={ny} r={r + 6} fill="none" stroke="var(--sr-coral)" strokeOpacity="0.8" strokeWidth="1.2" />}
              <circle cx={NODE_X} cy={ny} r={r} fill="#0b1020" stroke="var(--sr-violet)" strokeWidth="1.3" />
              <circle cx={NODE_X} cy={ny} r={+(r * 0.36).toFixed(1)} fill="#fff" />
            </g>
          </g>
        );
      })}

      {/* signals that support two insights: one dot, a thin ring, a line to each */}
      {signals.filter((s) => s.to.length > 1).map((s, i) => (
        <g key={i} className={`grp${focus !== null && s.to.includes(focus) ? " on" : ""}`}>
          <circle className="dot" cx={s.x} cy={s.y} r="7.5" fill="none" stroke="var(--sr-text)" strokeOpacity="0.45" strokeWidth="1" style={{ animationDelay: `${arriveDelay(s.x)}s` }} />
          {s.kind === "field" ? (
            <circle className="dot" cx={s.x} cy={s.y} r="3.6" fill="#62e8ef" style={{ animationDelay: `${arriveDelay(s.x)}s` }} />
          ) : (
            <circle className="dot" cx={s.x} cy={s.y} r="3.6" fill="#080d1a" stroke="var(--sr-online)" strokeWidth="1.6" style={{ animationDelay: `${arriveDelay(s.x)}s` }} />
          )}
        </g>
      ))}
    </svg>
  );
}

function Row({ ins, i, selected, onHover }: { ins: Insight; i: number; selected: boolean; onHover: (i: number | null) => void }) {
  const total = ins.field + ins.online;
  const split = [ins.field ? `${ins.field} field` : "", ins.online ? `${ins.online} online` : ""].filter(Boolean).join(", ");
  const lamp = ins.urgency === "High" ? "c" : ins.urgency === "Medium" ? "a" : "z";
  const cls = ins.urgency === "High" ? "urg" : ins.urgency === "Medium" ? "med" : "";
  return (
    <div className={`sr-irow${ins.urgency === "High" ? " hi" : ""}${selected ? " sel" : ""}`} onMouseEnter={() => onHover(i)} onMouseLeave={() => onHover(null)}>
      <div>
        <h3><span>{ins.competitor}:</span> {ins.title}</h3>
        <p className="sr-meta">
          <span className={cls}><i className={`sr-lamp ${lamp}`} />{ins.urgency}</span>
          <span>{ins.category}</span>
          <span>{ins.markets}</span>
          {ins.pricingMention && <span className="hold"><Icon d={icons.flag} small />Pricing mention</span>}
        </p>
      </div>
      <span className="sr-str"><Meter level={strengthLevel[ins.strength]} settle={1.5} />{ins.strength}</span>
      <span className="sr-sig"><b>{total}</b><span>{split}</span></span>
      {ins.pricingMention ? (
        <button type="button" className="sr-btn sm warn act">Review</button>
      ) : (
        <button type="button" className="sr-btn sm out act">View</button>
      )}
    </div>
  );
}

/** The library page's main column (top bar and page). Used by the library frame,
 *  and dimmed behind the insight card frames. */
export function LibraryView({ selected = 0 }: { selected?: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const [tab, setTab] = useState("All");
  const thisWeek = insights.filter((x) => x.group === "this-week");
  const watching = insights.filter((x) => x.group === "keep-watching");

  return (
      <div className="sr-main">
        <TopBar />
        <main className="sr-page">
          <div className="sr-hero">
            <div>
              <p className="sr-crumb">Insights Library, {week.label}</p>
              <h1>{week.signals} signals became <em>{week.insights} insights</em></h1>
              <p className="sr-sub">
                <AiTag>Linked by AI overnight</AiTag>
                Each insight combines field and online signals about the same topic and is ranked by urgency and strength.
              </p>
            </div>
            <div className="sr-nums">
              <div className="u">
                <b>{week.alerts}</b>
                <span>alerts</span>
                <button type="button" className="sr-btn txt">Review urgent insights<Icon d={icons.arrow} small /></button>
              </div>
              <div><b>{week.newCount}</b><span>new, not yet reviewed</span></div>
              <div><b>{week.sent}</b><span>sent in the last digest, {week.lastDigest}</span></div>
            </div>
          </div>

          <div className="sr-tools">
            <span className="sr-tabs" role="tablist">
              {[["All", 6], ["New", 3], ["Sent", 1]].map(([label, n]) => (
                <button key={label} type="button" role="tab" aria-selected={tab === label} className={tab === label ? "on" : ""} onClick={() => setTab(label as string)}>
                  {label}<em>{n}</em>
                </button>
              ))}
            </span>
            {["Competitor", "Country", "Franchise"].map((l) => (
              <button key={l} type="button" className="sr-dd">{l}<Icon d={icons.chevron} small /></button>
            ))}
            <button type="button" className="sr-btn txt sm">Clear all</button>
            <span className="sr-legend">
              <span><i />Field report</span>
              <span><i className="r" />Online source</span>
              <span><i className="n" />Insight, larger when more urgent and better evidenced</span>
            </span>
          </div>

          <section className="sr-field" aria-label="Signals and insights">
            <SignalPicture focus={hover} />
            <div className="sr-rows">
              <p className="sr-glab"><span><b>This week</b><span>{thisWeek.length} insights · most urgent first</span></span><span>Strength</span><span>Signals linked</span><span /></p>
              {thisWeek.map((ins) => {
                const i = insights.indexOf(ins);
                return <Row key={ins.id} ins={ins} i={i} selected={(hover ?? selected) === i} onHover={setHover} />;
              })}
              <p className="sr-glab" style={{ borderTop: "1px solid var(--sr-line)" }}><span><b>Keep watching</b><span>{watching.length} insight · low urgency, for awareness</span></span></p>
              {watching.map((ins) => {
                const i = insights.indexOf(ins);
                return <Row key={ins.id} ins={ins} i={i} selected={hover === i} onHover={setHover} />;
              })}
            </div>
          </section>

          <section className="sr-dock" aria-label="This week's digest">
            <span className="ring"><Icon d={icons.mail} /></span>
            <div>
              <b>This week's digest</b>
              <small>6 insights ready · 3 new</small>
            </div>
            <span className="sr-flex" />
            <button type="button" className="sr-btn out">Personalise selection and review digest</button>
            <button type="button" className="sr-btn lit"><Icon d={icons.send} />Select all and review digest</button>
          </section>
        </main>
      </div>
  );
}
