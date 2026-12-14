import { useState } from "react";
import "./_group.css";
import { LandingContent } from "./_shared/LandingContent";
import { Icon, icons, StrengthRings } from "./_shared/Shell";
import { BACKORDER_CHART_LANES, BACKORDER_SIGNALS } from "./_shared/data";

function ConvergenceChart() {
  const laneYs = [42, 92, 142, 192];
  const node = { x: 586, y: 117 };
  const xForDay = (d: number) => 156 + ((d - 2) / 5) * 334;
  const ticks = [2, 3, 4, 5, 6, 7];

  return (
    <svg
      className="a2-chart-svg"
      viewBox="0 0 650 242"
      role="img"
      aria-label="14 signals across Italy, Spain, France and EMEA-wide converging into 1 strong insight"
    >
      {/* Lane horizontal hairlines */}
      <g stroke="#E2E8F0" strokeWidth="1">
        {laneYs.map((y, i) => (
          <line key={i} x1="138" y1={y} x2="532" y2={y} />
        ))}
      </g>

      {/* Lane labels */}
      {BACKORDER_CHART_LANES.map((lane, i) => (
        <g key={lane.label}>
          <text x="4" y={laneYs[i] - 2} fill="#0F172A" fontSize="12" fontWeight="600">
            {lane.label}
          </text>
          <text x="4" y={laneYs[i] + 13} fill="#64748B" fontSize="10.5">
            {lane.sub}
          </text>
        </g>
      ))}

      {/* X-axis dates */}
      {ticks.map((t) => (
        <text key={t} x={xForDay(t)} y="228" textAnchor="middle" fill="#64748B" fontSize="10.5">
          {t} Dec
        </text>
      ))}

      {/* Curved convergence lines */}
      <g fill="none" stroke="#9BB6D3" strokeWidth="1.2" opacity="0.72">
        {BACKORDER_CHART_LANES.flatMap((lane, i) =>
          lane.days.map((d, j) => {
            const x = xForDay(d);
            const y = laneYs[i];
            const mx = (x + node.x) / 2;
            return (
              <path
                key={`${lane.label}-${j}`}
                d={`M${x} ${y} C${mx} ${y}, ${mx} ${node.y}, ${node.x - 24} ${node.y}`}
              />
            );
          })
        )}
      </g>

      {/* Signal dots */}
      {BACKORDER_CHART_LANES.flatMap((lane, i) =>
        lane.days.map((d, j) => {
          const x = xForDay(d);
          const y = laneYs[i];
          return lane.kind === "field" ? (
            <circle key={`${lane.label}-d-${j}`} cx={x} cy={y} r="4.2" fill="#14487E" />
          ) : (
            <circle
              key={`${lane.label}-d-${j}`}
              cx={x}
              cy={y}
              r="4.2"
              fill="#FFFFFF"
              stroke="#00C1DE"
              strokeWidth="2"
            />
          );
        })
      )}

      {/* Converged insight node */}
      <g>
        <circle cx={node.x} cy={node.y} r="22" fill="#FFFFFF" stroke="#14487E" strokeWidth="2" />
        <circle cx={node.x} cy={node.y} r="14" fill="none" stroke="#14487E" strokeWidth="1.8" opacity="0.75" />
        <circle cx={node.x} cy={node.y} r="7" fill="none" stroke="#14487E" strokeWidth="1.8" />
        <circle cx={node.x} cy={node.y} r="2.5" fill="#14487E" />
        <text x={node.x} y={node.y + 38} textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="600">
          1 insight
        </text>
        <text x={node.x} y={node.y + 53} textAnchor="middle" fill="#64748B" fontSize="11">
          Strong
        </text>
      </g>
    </svg>
  );
}

export function InsightCard() {
  const [recipients, setRecipients] = useState([
    "Marketing manager, Italy",
    "Marketing manager, Spain",
    "Marketing manager, France",
  ]);
  const [message, setMessage] = useState("");

  const handleDraft = () => {
    setMessage(
      "Olympus is short of biopsy forceps and snares in your market until January. Please check which accounts we can offer alternatives to this week."
    );
  };

  return (
    <div className="a2-stage">
      <div className="a2-backdrop-page" aria-hidden="true">
        <LandingContent selectedId="olympus-backorder" />
      </div>
      <div className="a2-scrim" aria-hidden="true" />

      <aside className="a2-drawer" aria-label="Insight card">
        <header className="a2-drawer-head">
          <div className="a2-drawer-nav">
            <button type="button" className="a2-sq-btn" aria-label="Close insight card">
              <Icon d={icons.close} small />
            </button>
            <span className="a2-drawer-pos">Insight 1 of 6</span>
            <span className="a2-flex" />
            <button type="button" className="a2-sq-btn" aria-label="Previous insight">
              <Icon d={icons.left} small />
            </button>
            <button type="button" className="a2-sq-btn" aria-label="Next insight">
              <Icon d={icons.right} small />
            </button>
          </div>

          <div className="a2-drawer-tags">
            <span className="a2-tag dark">Supply &amp; availability</span>
            <span className="a2-tag dark">Olympus</span>
            <span className="a2-tag dark">IT, ES, FR</span>
            <span className="a2-tag dark-cyan">New</span>
          </div>

          <h2>Olympus can't supply biopsy forceps and snares in Italy, Spain and France</h2>
          <p className="a2-drawer-meta">
            First seen 2 Dec · last updated today, 07:40 · 14 signals from field teams and online research
          </p>

          <div className="a2-metrics">
            <div className="a2-metric">
              <small>Urgency</small>
              <div className="a2-metric-val high">
                <i className="a2-urg-dot" style={{ background: "#FF7875" }} />
                High
              </div>
              <p>Accounts are short of product today</p>
            </div>
            <div className="a2-metric">
              <small>Strength</small>
              <div className="a2-metric-val">
                <StrengthRings size={26} onDark />
                Strong
              </div>
              <p>Field and online agree · no conflicts</p>
            </div>
            <div className="a2-metric">
              <small>Spread</small>
              <div className="a2-metric-val">3 markets</div>
              <p>Italy and Spain from the field, France from online sources</p>
            </div>
          </div>
        </header>

        <div className="a2-drawer-body">
          <div>
            <div className="a2-sec-head">
              <span>How the picture formed</span>
              <span className="a2-legend">
                <span><i className="a2-leg-dot" />Field report</span>
                <span><i className="a2-leg-ring" />Online source</span>
              </span>
              <span className="a2-sec-meta">14 signals, 2 to 7 Dec</span>
            </div>

            <div className="a2-chart-box">
              <ConvergenceChart />
            </div>

            <div className="a2-why-row">
              <b>Why it is strong:</b>
              <span className="a2-tag green">✓ 3 markets</span>
              <span className="a2-tag green">✓ Field and online agree</span>
              <span className="a2-tag green">✓ No conflicting signal</span>
            </div>

            <div className="a2-sec-head" style={{ marginTop: 22 }}>
              <span>Key signals</span>
              <span className="a2-sec-meta">
                6 of 14 · <button type="button">View all</button>
              </span>
            </div>

            <div className="a2-signals-list">
              {BACKORDER_SIGNALS.map((sig) => (
                <div key={sig.n} className="a2-signal-row">
                  <span className="a2-sig-num">{sig.n}</span>
                  <span className="a2-sig-src">{sig.source}</span>
                  <span className="a2-sig-text">{sig.text}</span>
                  <span className="a2-sig-right">
                    <span className={`a2-tag market${sig.marketAccent ? " accent" : ""}`}>
                      {sig.market}
                    </span>
                    <span>{sig.meta}</span>
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="a2-side">
            <button type="button" className="a2-btn outline wide">
              <Icon d={icons.pencil} small />
              Edit insight card
            </button>

            <section className="a2-panel" aria-label="Send this insight">
              <h3>Send this insight</h3>

              <label className="a2-field-label" htmlFor="a2-to-input">To</label>
              <input
                id="a2-to-input"
                type="text"
                className="a2-input"
                placeholder="Name, team or email"
              />

              <p className="a2-field-label">Suggested</p>
              <div className="a2-chips">
                {recipients.map((role) => (
                  <span key={role} className="a2-chip">
                    {role}
                    <button
                      type="button"
                      aria-label={`Remove ${role}`}
                      onClick={() => setRecipients((prev) => prev.filter((r) => r !== role))}
                    >
                      <Icon d={icons.close} small />
                    </button>
                  </span>
                ))}
              </div>
              <button type="button" className="a2-add-link">+ Add a person</button>

              <div className="a2-field-label" style={{ marginTop: 14 }}>
                <label htmlFor="a2-msg-input">Message</label>
                <button type="button" className="a2-ai-chip soft" onClick={handleDraft}>
                  <Icon d={icons.spark} small />
                  Draft with AI
                </button>
              </div>
              <textarea
                id="a2-msg-input"
                className="a2-textarea"
                placeholder="Write a message to go with this insight"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />

              <button type="button" className="a2-btn primary wide" style={{ marginTop: 12 }}>
                <Icon d={icons.send} small />
                Send this insight now
              </button>
            </section>
          </div>
        </div>
      </aside>
    </div>
  );
}
