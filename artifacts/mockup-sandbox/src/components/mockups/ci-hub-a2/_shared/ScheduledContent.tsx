import { AppShell, Icon, icons } from "./Shell";

const ROWS: [string, string][] = [
  ["To", "Field teams in 7 markets (42) · EMEA marketing leads (6) · franchise leads (4)"],
  ["Contains", "4 insights: Olympus backorder · Cook Medical · Micro-Tech EVT · STERIS"],
  ["Scheduled by", "CI Lead, today at 11:42"],
];

const NEXT = [
  "You can edit or cancel it until Friday 10:00.",
  "Recipients get the email with a link to their dashboard.",
  'The four insights are marked "Sent" in the Insights Library once it goes out.',
  "Opens and responses show up in the Health dashboard.",
];

/* Screen 11: the digest is scheduled. */
export function ScheduledContent() {
  return (
    <AppShell active="library">
      <div className="a2-digest-page-head">
        <button type="button" className="a2-back-link"><Icon d={icons.arrowLeft} small />Insights Library</button>
        <div className="a2-digest-title-row">
          <div>
            <h1>Week 50 digest</h1>
            <p>Scheduled. Nothing more to do until Friday.</p>
          </div>
          <div className="a2-stepper" aria-label="Digest steps">
            <span className="a2-step done"><span className="a2-step-dot done"><Icon d={icons.check} small /></span>Review</span>
            <span className="a2-step-line" aria-hidden="true" />
            <span className="a2-step done"><span className="a2-step-dot done"><Icon d={icons.check} small /></span>Send digest</span>
          </div>
        </div>
      </div>
      <main className="a2-body" style={{ paddingTop: 8 }}>
        <section className="a2-done-card" aria-labelledby="a2-done-title">
          <span className="a2-done-ic"><Icon d={icons.check} /></span>
          <h2 id="a2-done-title">Digest scheduled</h2>
          <p className="a2-done-sub">The Week 50 digest goes out on Friday 12 December at 10:00 to 52 recipients.</p>
          <dl className="a2-facts">
            {ROWS.map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd><b>{v}</b></dd></div>
            ))}
          </dl>
          <h3 className="a2-next-h">What happens next</h3>
          <ul className="a2-next">{NEXT.map((n) => <li key={n}>{n}</li>)}</ul>
          <div style={{ textAlign: "center", marginTop: 22 }}>
            <button type="button" className="a2-btn primary">Back to Insights Library <Icon d={icons.arrowRight} small /></button>
          </div>
        </section>
      </main>
    </AppShell>
  );
}
