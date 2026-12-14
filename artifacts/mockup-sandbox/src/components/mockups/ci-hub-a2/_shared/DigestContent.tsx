import { useState } from "react";
import { AiChip, AppShell, Icon, icons, UrgencyLabel } from "./Shell";
import { DigestConfirm } from "./DigestConfirm";
import { ScheduledContent } from "./ScheduledContent";

export function DigestContent({ initialConfirm = false }: { initialConfirm?: boolean }) {
  const [confirm, setConfirm] = useState(initialConfirm);
  const [scheduled, setScheduled] = useState(false);
  if (scheduled) return <ScheduledContent />;
  return (
    <AppShell active="library">
      <div className="a2-digest-page-head">
        <button type="button" className="a2-back-link">
          <Icon d={icons.arrowLeft} small />
          Insights Library
        </button>

        <div className="a2-digest-title-row">
          <div>
            <h1>Week 50 digest</h1>
            <p>Compiled from this week's reviewed insights. Check how recipients will see it before sending.</p>
          </div>

          <div className="a2-stepper" aria-label="Digest steps">
            <span className="a2-step done">
              <span className="a2-step-dot done">
                <Icon d={icons.check} small />
              </span>
              Review
            </span>
            <span className="a2-step-line" aria-hidden="true" />
            <span className="a2-step current">
              <span className="a2-step-dot current">2</span>
              Send digest
            </span>
          </div>
        </div>
      </div>

      <main className="a2-body" style={{ paddingTop: 0 }}>
        <section className="a2-settings-bar" aria-label="Digest send settings">
          <div className="a2-setting">
            <label>WHEN</label>
            <button type="button" className="a2-select-pill">
              Fri 12 Dec · 10:00
              <Icon d={icons.down} small />
            </button>
          </div>
          <div className="a2-setting">
            <label>CHANNEL</label>
            <button type="button" className="a2-select-pill">
              Email
              <Icon d={icons.down} small />
            </button>
          </div>
          <div className="a2-setting">
            <label>RECIPIENTS</label>
            <button type="button" className="a2-select-pill">
              52 recipients · 3 groups
              <Icon d={icons.down} small />
            </button>
          </div>
          <div className="a2-setting">
            <label>INSIGHTS</label>
            <button type="button" className="a2-select-pill">
              4 selected
              <Icon d={icons.down} small />
            </button>
          </div>

          <span className="a2-flex" />

          <button type="button" className="a2-btn outline">Send a test to me</button>
          <button type="button" className="a2-btn primary" onClick={() => setConfirm(true)}>
            <Icon d={icons.send} small />
            Send digest
          </button>
        </section>

        <section className="a2-email-wrap" aria-label="Email preview">
          <div className="a2-email-meta-bar">
            <AiChip soft>AI-drafted</AiChip>
            <span>Email preview · as recipients will see it</span>
            <span className="a2-flex" />
            <span>Reviewed by CI Lead</span>
            <button type="button" className="a2-btn sm outline">
              <Icon d={icons.pencil} small />
              Edit text
            </button>
          </div>

          <article className="a2-email-card">
            <dl className="a2-envelope">
              <dt>From</dt>
              <dd>CI Lead, EMEA Endoscopy</dd>
              <dt>To</dt>
              <dd>Field teams, EMEA marketing leads, franchise leads (52)</dd>
              <dt>Subject</dt>
              <dd><strong>Weekly digest, week 50: two supply openings and one new launch</strong></dd>
            </dl>

            <div className="a2-email-banner">
              <p className="a2-eyebrow">CI HUB · COMPETITIVE INTELLIGENCE DIGEST</p>
              <h2>Week 50 · 7 to 13 December 2026</h2>
              <p>Endoscopy EMEA</p>
            </div>

            <div className="a2-email-body">
              <div>
                <p className="a2-exec-label">EXECUTIVE SUMMARY</p>
                <p className="a2-exec-intro">
                  Two competitors have supply problems we can act on this week, and one has launched against us.
                </p>
                <ul className="a2-exec-list">
                  <li>Olympus cannot supply biopsy forceps and snares in Italy, Spain and France. This is the best chance this quarter to win its accounts.</li>
                  <li>Cook Medical is ending a biliary stent range in Denmark. Its accounts will need a new supplier by March.</li>
                  <li>Micro-Tech has moved into EVT against Endo-SPONGE. Expect pressure in Germany and the Netherlands from January.</li>
                </ul>
              </div>

              <div>
                <div className="a2-email-sec-title">
                  <h3>Franchise level</h3>
                  <span>3 insights</span>
                </div>
                <p className="a2-email-subcat">ETM</p>
                <div className="a2-email-cards">
                  <div className="a2-email-icard">
                    <div className="a2-email-icard-meta">
                      <UrgencyLabel urgency="High" />
                      <span>Olympus</span>
                      <span>IT, ES, FR</span>
                    </div>
                    <h4>Olympus can't supply biopsy forceps and snares</h4>
                    <p>What it means: Accounts are short of product now and are asking for alternatives. Offer ours this week.</p>
                  </div>

                  <div className="a2-email-icard">
                    <div className="a2-email-icard-meta">
                      <UrgencyLabel urgency="Medium" />
                      <span>Micro-Tech</span>
                      <span>DE, NL, ES</span>
                    </div>
                    <h4>Micro-Tech launched an EVT system at ESGE, aimed at Endo-SPONGE</h4>
                    <p>What it means: Roll-out in Germany and the Netherlands is expected from January.</p>
                  </div>
                </div>
              </div>

              <div>
                <div className="a2-email-sec-title">
                  <h3>Company level</h3>
                  <span>1 insight</span>
                </div>
                <div className="a2-email-cards">
                  <div className="a2-email-icard">
                    <div className="a2-email-icard-meta">
                      <UrgencyLabel urgency="Low" />
                      <span>STERIS</span>
                      <span>Global</span>
                    </div>
                    <h4>STERIS filed a 510(k) for a new snare range</h4>
                    <p>What it means: No EMEA impact yet. Expected in Europe in 2027 at the earliest.</p>
                  </div>
                </div>
              </div>

              <div className="a2-email-cta">
                <button type="button" className="a2-btn primary">Go to your dashboard →</button>
                <p>See the insights for your market and tell us how you responded.</p>
              </div>

              <p className="a2-email-foot">
                Reviewed by CI Lead, 8 Dec 2026 · Summaries drafted with AI and checked by a person · Internal use only · Expires 8 Jan 2027
              </p>
            </div>
          </article>
        </section>
      </main>
      {confirm && <DigestConfirm onBack={() => setConfirm(false)} onProceed={() => setScheduled(true)} />}
    </AppShell>
  );
}
