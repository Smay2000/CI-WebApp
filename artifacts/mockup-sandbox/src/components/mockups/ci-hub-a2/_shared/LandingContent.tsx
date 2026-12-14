import { useState } from "react";
import { AiChip, AppShell, Icon, icons, UrgencyLabel } from "./Shell";
import { INSIGHTS } from "./data";

type TabId = "all" | "new" | "hold" | "sent";

export function LandingContent({ selectedId }: { selectedId?: string }) {
  const [tab, setTab] = useState<TabId>("all");

  const filtered = INSIGHTS.filter((row) => {
    if (tab === "new") return !row.tag || row.id === "olympus-backorder" || row.id === "cook-eol" || row.id === "olympus-duodenoscope";
    if (tab === "hold") return Boolean(row.held);
    if (tab === "sent") return row.tag === "Sent";
    return true;
  });

  const thisWeek = filtered.filter((r) => r.group === "week");
  const watching = filtered.filter((r) => r.group === "watching");

  return (
    <AppShell active="library">
      <section className="a2-dark-header" aria-label="Insights Library summary">
        <p className="a2-eyebrow">INSIGHTS LIBRARY</p>
        <h1>All Insights</h1>
        <p className="a2-header-sub">
          Field reports and online research on the same topic are linked into one insight, then ranked by how urgent it is and how strong the evidence is.
        </p>

        <div className="a2-summary-strip">
          <div className="a2-summary-ai">
            <AiChip>AI summary · this week</AiChip>
            <p>Two competitors have supply problems we can act on, and Micro-Tech has launched against Endo-SPONGE.</p>
            <small>46 signals were linked into 6 insights overnight.</small>
          </div>
          <div className="a2-kpi urgent">
            <b>2</b>
            <span>urgent</span>
            <button type="button" className="a2-kpi-link">Review urgent →</button>
          </div>
          <div className="a2-kpi new">
            <b>3</b>
            <span>new, not yet reviewed</span>
          </div>
          <div className="a2-kpi">
            <b>1</b>
            <span>sent in the 2 Dec digest</span>
          </div>
        </div>
      </section>

      <main className="a2-body">
        <div className="a2-filters">
          <div className="a2-seg" role="tablist" aria-label="Filter insights">
            <button type="button" role="tab" aria-selected={tab === "all"} className={tab === "all" ? "active" : ""} onClick={() => setTab("all")}>
              All <em>6</em>
            </button>
            <button type="button" role="tab" aria-selected={tab === "new"} className={tab === "new" ? "active" : ""} onClick={() => setTab("new")}>
              New <em>3</em>
            </button>
            <button type="button" role="tab" aria-selected={tab === "hold"} className={tab === "hold" ? "active" : ""} onClick={() => setTab("hold")}>
              Compliance hold <em>1</em>
            </button>
            <button type="button" role="tab" aria-selected={tab === "sent"} className={tab === "sent" ? "active" : ""} onClick={() => setTab("sent")}>
              Sent <em>1</em>
            </button>
          </div>

          <div className="a2-dropdowns">
            <button type="button" className="a2-dd">Competitor <Icon d={icons.down} small /></button>
            <button type="button" className="a2-dd">Country <Icon d={icons.down} small /></button>
            <button type="button" className="a2-dd">Franchise <Icon d={icons.down} small /></button>
          </div>
        </div>

        <section className="a2-table-card" aria-label="Insights list">
          <div className="a2-thead">
            <span>INSIGHT</span>
            <span>URGENCY</span>
            <span>STRENGTH OF EVIDENCE</span>
            <span />
          </div>

          {thisWeek.length > 0 && (
            <>
              <div className="a2-group-bar">
                <b>This week</b>
                <span>{thisWeek.length} insights · most urgent first</span>
              </div>
              {thisWeek.map((row) => (
                <div
                  key={row.id}
                  className={`a2-row${row.held ? " held" : ""}${selectedId === row.id ? " selected" : ""}`}
                >
                  <div>
                    <div className="a2-row-title">
                      <span>
                        <span className="a2-row-comp">{row.competitor}: </span>
                        <strong>{row.title}</strong>
                      </span>
                      {row.tag === "Sent" && <span className="a2-tag cyan">Sent</span>}
                      {row.tag === "Pricing mention" && (
                        <span className="a2-tag hold">
                          <Icon d={icons.flag} small />
                          Pricing mention
                        </span>
                      )}
                    </div>
                    <p className="a2-row-sub">{row.category} · {row.markets}</p>
                  </div>

                  <UrgencyLabel urgency={row.urgency} />

                  <div className="a2-str">
                    <b>{row.strength}</b>
                    <small>{row.signalsText}</small>
                  </div>

                  <button
                    type="button"
                    className={`a2-btn sm ${row.actionLabel === "Review" ? "review" : "outline"}`}
                  >
                    {row.actionLabel}
                  </button>
                </div>
              ))}
            </>
          )}

          {watching.length > 0 && (
            <>
              <div className="a2-group-bar">
                <b>Keep watching</b>
                <span>{watching.length} insight · low urgency, for awareness</span>
              </div>
              {watching.map((row) => (
                <div
                  key={row.id}
                  className={`a2-row${selectedId === row.id ? " selected" : ""}`}
                >
                  <div>
                    <div className="a2-row-title">
                      <span>
                        <span className="a2-row-comp">{row.competitor}: </span>
                        <strong>{row.title}</strong>
                      </span>
                    </div>
                    <p className="a2-row-sub">{row.category} · {row.markets}</p>
                  </div>

                  <UrgencyLabel urgency={row.urgency} />

                  <div className="a2-str">
                    <b>{row.strength}</b>
                    <small>{row.signalsText}</small>
                  </div>

                  <button type="button" className="a2-btn sm outline">
                    {row.actionLabel}
                  </button>
                </div>
              ))}
            </>
          )}
        </section>

        <footer className="a2-digest-bar" aria-label="Week 50 digest">
          <span className="a2-digest-icon" aria-hidden="true">
            <Icon d={icons.send} />
          </span>
          <div>
            <b>Week 50 digest</b>
            <small>6 insights ready · 3 new this week</small>
          </div>
          <div className="a2-digest-actions">
            <button type="button" className="a2-btn ghost-dark">
              <Icon d={icons.sliders} small />
              Personalise selection
            </button>
            <button type="button" className="a2-btn white">
              Review and send digest →
            </button>
          </div>
        </footer>
      </main>
    </AppShell>
  );
}
