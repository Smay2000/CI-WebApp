import { Fragment, useState } from "react";
import { AiTag, Icon, icons, Meter, Rail } from "./Shell";
import { LibraryView } from "./LibraryView";
import type { CardData, LogSignal } from "./cards";

const PAGE = 5;
const NODE = { x: 640, y: 142 };

/* How the picture formed: one insight, lanes by market, days left to right. */
function HowItFormed({ card }: { card: CardData }) {
  const { lanes, start, end, ticks, nodeNote, emptyLane } = card.picture;
  const laneY = lanes.map((_, i) => (lanes.length === 1 ? NODE.y : 52 + (i * 180) / (lanes.length - 1)));
  const xOf = (d: number) => 96 + ((d - start) * 404) / (end - start);
  const seen = new Map<string, number>();
  const dots = [...card.signals]
    .sort((a, b) => a.day - b.day || a.n - b.n)
    .map((s) => {
      const key = `${s.lane}-${s.day}`;
      const k = seen.get(key) ?? 0;
      seen.set(key, k + 1);
      return { s, x: xOf(s.day) + k * 22, y: laneY[lanes.indexOf(s.lane)] };
    });
  const delay = (x: number) => ((x - 96) / 450) * 0.9;
  const r = card.urgent ? 20 : 14;

  return (
    <svg className="sr-dsvg" viewBox="0 0 700 290" role="img" aria-label={`${card.signals.length} signals from ${lanes.join(", ")} converging into one insight`}>
      <defs>
        <linearGradient id="sr-d-g" gradientUnits="userSpaceOnUse" x1="96" y1="0" x2="640" y2="0">
          <stop offset="0" stopColor="#62e8ef" stopOpacity="0.25" />
          <stop offset="0.5" stopColor="#6fb8ff" stopOpacity="0.7" />
          <stop offset="1" stopColor="#b98cff" stopOpacity="0.85" />
        </linearGradient>
        <radialGradient id="sr-d-n">
          <stop offset="0" stopColor="#b45cff" stopOpacity="0.38" />
          <stop offset="1" stopColor="#8800cc" stopOpacity="0" />
        </radialGradient>
        <filter id="sr-d-b" x="-300%" y="-300%" width="700%" height="700%"><feGaussianBlur stdDeviation="3.5" /></filter>
      </defs>
      <g stroke="rgba(160,180,235,0.1)">
        {ticks.map((t) => <path key={t} d={`M${xOf(t)} 24V252`} strokeDasharray="2 5" />)}
        {laneY.map((y, i) => <path key={i} d={`M72 ${y}H540`} />)}
      </g>
      <g fill="var(--sr-text-3)" fontSize="11.5">
        {lanes.map((l, i) => <text key={l} x="0" y={laneY[i] + 4}>{l}</text>)}
        {ticks.map((t) => <text key={t} x={xOf(t)} y="274" textAnchor="middle">{t} Dec</text>)}
      </g>
      {emptyLane && (
        <text x="96" y={laneY[lanes.indexOf("Online")] - 10} fill="var(--sr-text-3)" fontSize="11.5" fontStyle="italic">{emptyLane}</text>
      )}
      <g fill="none" stroke="url(#sr-d-g)" strokeWidth="1.3">
        {dots.map(({ s, x, y }) => {
          const mx = Math.round((x + NODE.x) / 2);
          return <path key={s.n} className="ln" pathLength={1} d={`M${x} ${y}C${mx} ${y} ${mx} ${NODE.y} ${NODE.x} ${NODE.y}`} style={{ animationDelay: `${delay(x) + 0.35}s` }} />;
        })}
      </g>
      {card.urgent && (
        <g fill="#62e8ef" filter="url(#sr-d-b)" opacity="0.8">
          {dots.filter((d) => d.s.kind === "field").map(({ s, x, y }) => <circle key={s.n} className="dot" cx={x} cy={y} r="4" style={{ animationDelay: `${delay(x)}s` }} />)}
        </g>
      )}
      {dots.map(({ s, x, y }) => (
        <g key={s.n}>
          {s.pricing && <circle className="dot" cx={x} cy={y} r="8" fill="none" stroke="var(--sr-amber)" strokeOpacity="0.8" strokeWidth="1.2" style={{ animationDelay: `${delay(x)}s` }} />}
          {s.also && <circle className="dot" cx={x} cy={y} r="7.5" fill="none" stroke="var(--sr-text)" strokeOpacity="0.45" strokeWidth="1" style={{ animationDelay: `${delay(x)}s` }} />}
          {s.kind === "field" ? (
            <circle className="dot" cx={x} cy={y} r="3.6" fill="#62e8ef" style={{ animationDelay: `${delay(x)}s` }} />
          ) : (
            <circle className="dot" cx={x} cy={y} r="3.6" fill="#0b1020" stroke="var(--sr-online)" strokeWidth="1.6" style={{ animationDelay: `${delay(x)}s` }} />
          )}
          {s.cited && (
            <g className="node" style={{ animationDelay: `${delay(x) + 0.2}s` }}>
              <rect x={x - 8} y={y - 29} width="16" height="16" rx="4" fill="rgba(0,190,204,0.16)" />
              <text x={x} y={y - 17} textAnchor="middle" fontSize="10.5" fontWeight="600" fill="var(--sr-teal-bright)">{s.n}</text>
            </g>
          )}
        </g>
      ))}
      <g className="node" style={{ animationDelay: "1.15s" }}>
        <circle cx={NODE.x} cy={NODE.y} r={card.urgent ? 48 : 36} fill="url(#sr-d-n)" opacity={card.urgent ? 1 : 0.7} />
        {card.urgent && <circle cx={NODE.x} cy={NODE.y} r="30" fill="none" stroke="var(--sr-coral)" strokeOpacity="0.7" strokeWidth="1.2" />}
        <circle cx={NODE.x} cy={NODE.y} r={r} fill="#0b1020" stroke="var(--sr-violet)" strokeWidth="1.4" />
        <circle cx={NODE.x} cy={NODE.y} r={card.urgent ? 7 : 5} fill="#fff" />
        <text x={NODE.x} y="204" textAnchor="middle" fill="var(--sr-text)" fontSize="12.5" fontWeight="500">One insight</text>
        <text x={NODE.x} y="221" textAnchor="middle" fill="var(--sr-text-3)" fontSize="11.5">{nodeNote}</text>
      </g>
    </svg>
  );
}

function Reported({ s }: { s: LogSignal }) {
  if (!s.highlight) return <>{s.text}</>;
  const [a, b] = s.text.split(s.highlight);
  return <>{a}<mark className="sr-price">{s.highlight}</mark>{b}</>;
}

const saidLamp = (s: LogSignal) => (s.said === "Customer said" ? "" : s.said === "Second-hand" ? "a" : "z");

function EvidenceLog({ card }: { card: CardData }) {
  const [open, setOpen] = useState(true);
  const [tab, setTab] = useState<"All" | "Field" | "Online">("All");
  const [page, setPage] = useState(0);
  const [excluded, setExcluded] = useState<Set<number>>(new Set());
  const all = [...card.signals].sort((a, b) => a.day - b.day || a.n - b.n);
  const counts = { All: all.length, Field: all.filter((s) => s.kind === "field").length, Online: all.filter((s) => s.kind === "online").length };
  const list = tab === "All" ? all : all.filter((s) => s.kind === tab.toLowerCase());
  const pages = Math.max(1, Math.ceil(list.length / PAGE));
  const shown = list.slice(page * PAGE, page * PAGE + PAGE);
  const toggle = (n: number) => setExcluded((x) => { const y = new Set(x); y.has(n) ? y.delete(n) : y.add(n); return y; });

  return (
    <section className={`sr-log${open ? "" : " shut"}`} aria-label="Evidence log">
      <div className="sr-log-h">
        <button type="button" className="sr-sqb" aria-expanded={open} aria-label={open ? "Collapse the evidence log" : "Expand the evidence log"} onClick={() => setOpen(!open)}>
          <span style={{ display: "grid", transform: open ? "none" : "rotate(180deg)" }}><Icon d={icons.up} /></span>
        </button>
        <div><b>Evidence log</b><small>Every signal behind this insight, so you can judge it yourself</small></div>
        <span className="sr-flex" />
        {open && (
          <span className="sr-tabs" role="tablist">
            {(["All", "Field", "Online"] as const).map((t) => (
              <button key={t} type="button" role="tab" aria-selected={tab === t} className={tab === t ? "on" : ""} onClick={() => { setTab(t); setPage(0); }}>{t}<em>{counts[t]}</em></button>
            ))}
          </span>
        )}
      </div>
      {open && (
        <>
          <div className="sr-log-r head"><span /><span>Source</span><span>What was reported</span><span>Heard from</span><span>Date</span><span /></div>
          {shown.length === 0 && <p className="sr-log-none">No {tab.toLowerCase()} signals yet.</p>}
          {shown.map((s) => {
            const out = excluded.has(s.n);
            return (
              <div key={s.n} className={`sr-log-r${out ? " out" : ""}${s.pricing ? " held" : ""}`}>
                <em>{s.n}</em>
                <span><b>{s.source}</b><small>{s.from}</small></span>
                <div>
                  <p><Reported s={s} /></p>
                  {s.pricing && <small className="hold"><Icon d={icons.flag} small />Pricing mention</small>}
                  {s.also && <small>{s.also}</small>}
                </div>
                <span><b>{s.channel}</b><small><i className={`sr-lamp ${saidLamp(s)}`} />{s.said}</small></span>
                <time>{s.day} Dec</time>
                <button type="button" className="sr-btn sm txt" onClick={() => toggle(s.n)}>{out ? "Include" : "Exclude"}</button>
              </div>
            );
          })}
          <div className="sr-log-f">
            <span>
              {list.length === 0 ? "Showing 0 of 0" : `Showing ${page * PAGE + 1} to ${page * PAGE + shown.length} of ${list.length}`}
              {excluded.size > 0 && ` · ${excluded.size} excluded`}
            </span>
            <span className="sr-flex" />
            <span>Excluded signals stop counting towards strength</span>
            <span className="sr-pager">
              <button type="button" aria-label="Previous page" disabled={page === 0} onClick={() => setPage(page - 1)}><Icon d={icons.left} small /></button>
              {Array.from({ length: pages }, (_, i) => (
                <button key={i} type="button" className={i === page ? "on" : ""} onClick={() => setPage(i)}>{i + 1}</button>
              ))}
              <button type="button" aria-label="Next page" disabled={page >= pages - 1} onClick={() => setPage(page + 1)}><Icon d={icons.right} small /></button>
            </span>
          </div>
        </>
      )}
    </section>
  );
}

function SendPanel({ card }: { card: CardData }) {
  const [people, setPeople] = useState(card.recipients ?? []);
  if (card.onHold) {
    return (
      <section className="sr-send" aria-label="Send this insight">
        <p className="sr-sech">Send this insight</p>
        <p className="sr-locked"><Icon d={icons.lock} small />{card.onHold}</p>
      </section>
    );
  }
  return (
    <section className="sr-send" aria-label="Send this insight">
      <p className="sr-sech">Send this insight</p>
      <label className="sr-flabel" htmlFor="sr-to">To</label>
      <input id="sr-to" className="sr-input" placeholder="Name, team or email" />
      <p className="sr-flabel">Suggested shares</p>
      <div className="sr-chips">
        {people.map((p) => (
          <span key={p} className="sr-chip">{p}<button type="button" aria-label={`Remove ${p}`} onClick={() => setPeople(people.filter((x) => x !== p))}><Icon d={icons.close} small /></button></span>
        ))}
        <button type="button" className="sr-btn sm txt"><Icon d={icons.plus} small />Add a person</button>
      </div>
      <p className="sr-flabel row"><label htmlFor="sr-msg">Message</label><span className="sr-flex" /><button type="button" className="sr-aitag btn"><Icon d={icons.spark} small />Draft with AI</button></p>
      <textarea id="sr-msg" className="sr-input area" placeholder="Write a message to go with this insight" />
      <button type="button" className="sr-btn lit wide"><Icon d={icons.send} />Send this insight now</button>
    </section>
  );
}

function Suggestion({ card }: { card: CardData }) {
  const s = card.suggestion;
  if (!s) return null;
  return (
    <section className="sr-suggest" aria-label="Potential edit suggestion">
      <p className="sr-sech">Potential edit suggestion</p>
      <AiTag>{s.title}</AiTag>
      <dl>
        <div><dt>Original</dt><dd>{s.before}<del>{s.removed}</del>{s.after}</dd></div>
        <div><dt>Suggested</dt><dd>{s.before}<ins>{s.added}</ins>{s.after}</dd></div>
      </dl>
      <div className="sr-suggest-act">
        <button type="button" className="sr-btn lit">Apply suggestion</button>
        <button type="button" className="sr-btn out">Edit it myself</button>
        <button type="button" className="sr-btn txt">Keep the original wording</button>
      </div>
    </section>
  );
}

export function CardDrawer({ card }: { card: CardData }) {
  const cited = card.signals.filter((s) => s.cited).sort((a, b) => a.n - b.n);
  return (
    <aside className="sr-drawer" aria-label="Insight">
      <div className="sr-dhead">
        <button type="button" className="sr-sqb" aria-label="Close"><Icon d={icons.close} /></button>
        <span>{card.position}</span>
        <span className="sr-flex" />
        <button type="button" className="sr-sqb" aria-label="Previous insight"><Icon d={icons.left} /></button>
        <button type="button" className="sr-sqb" aria-label="Next insight"><Icon d={icons.right} /></button>
      </div>

      <div className="sr-dbody">
        <p className="sr-tags">
          {card.tags.map((t) => (
            <span key={t.label} className={`sr-tag${t.kind ? ` ${t.kind}` : ""}`}>{t.kind === "hold" && <Icon d={icons.flag} small />}{t.label}</span>
          ))}
        </p>
        <h2>{card.title}</h2>
        <p className="sr-lede">{card.meta}</p>

        {card.held && (
          <div className="sr-held" role="status">
            <span className="mk"><Icon d={icons.flag} small /></span>
            <div><b>{card.held.title}</b><p>{card.held.text}</p></div>
          </div>
        )}

        <div className="sr-ins">
          {card.stats.map((s) => (
            <div key={s.label}>
              <small>{s.label}</small>
              <b className={s.tone ?? ""}>
                {s.tone && <i className={`sr-lamp ${s.tone === "urg" ? "c" : "a"}`} />}
                {s.meter !== undefined && <Meter level={s.meter} settle={1.4} />}
                {s.value}
              </b>
              <span>{s.note}</span>
            </div>
          ))}
        </div>

        <div className="sr-dcols">
          <div>
            <p className="sr-sech">How the picture formed<span className="sr-flex" /><span className="sr-legend"><span><i />Field report</span><span><i className="r" />Online source</span></span></p>
            <HowItFormed card={card} />
            <p className="sr-sech" style={{ marginTop: 14 }}>Cited in the brief<span className="sr-flex" /><span className="q">{cited.length} of {card.signals.length} {card.signals.length === 1 ? "signal" : "signals"}</span></p>
            <div className="sr-evid">
              {cited.map((s) => (
                <div key={s.n}><em>{s.n}</em><b>{s.kind === "field" ? s.from : s.channel}</b><span>{s.highlight ? s.text.replace(s.highlight, "…") : s.text}</span><small>{s.kind === "field" ? "Field" : "Online"}, {s.day} Dec</small></div>
              ))}
            </div>
            <div className="sr-gap" style={{ marginTop: 18 }}>
              <small><i className="sr-lamp a" />Not known yet</small>
              <p>{card.notKnown.text}</p>
              <p className="brow"><button type="button" className="sr-btn sm out">Ask the field</button>{card.notKnown.reps}</p>
            </div>
            <p className="sr-sech" style={{ marginTop: 22 }}>History</p>
            <dl className="sr-hist">
              {card.history.map(([when, what]) => (
                <Fragment key={when + what}><dt>{when}</dt><dd>{what}</dd></Fragment>
              ))}
            </dl>
          </div>

          <div className="sr-side">
            <div className="sr-brief">
              <AiTag>So what, inferred from the signals</AiTag>
              <p className="lead">
                {card.soWhat.map(([t, refs], i) => (
                  <Fragment key={i}>{i > 0 && " "}{t}{refs.map((n) => <sup key={n}>{n}</sup>)}</Fragment>
                ))}
              </p>
            </div>
            <Suggestion card={card} />
            <SendPanel card={card} />
          </div>
        </div>

        <EvidenceLog card={card} />
      </div>

      <div className="sr-dfoot">
        <button type="button" className="sr-btn txt"><Icon d={icons.pencil} />Edit insight card</button>
        <span className="sr-flex" />
        <button type="button" className="sr-btn out">Save edits</button>
        <button type="button" className="sr-btn out">Close</button>
      </div>
    </aside>
  );
}

/** A full frame: the side menu, the library dimmed behind, and the card on top. */
export function CardFrame({ card }: { card: CardData }) {
  return (
    <div className="sr">
      <Rail active="library" />
      <div className="sr-stage">
        <div className="sr-dim" aria-hidden="true"><LibraryView selected={card.selectedRow} /></div>
        <div className="sr-scrim" />
        <CardDrawer card={card} />
      </div>
    </div>
  );
}
