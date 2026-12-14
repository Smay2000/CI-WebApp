import type { ReactNode } from "react";
import { Link } from "wouter";
import { Icon, icons, UrgencyLabel } from "@/a2/_shared/Shell";
import { useMarketInsights, useStore, URGENCY_RANK } from "@/store/store";
import { MARKETS } from "@/store/content";
import { marketLabel } from "./Shell";

function DarkHeader({ eyebrow, title, sub, right }: { eyebrow: string; title: string; sub: string; right?: ReactNode }) {
  return (
    <section className="a2-dark-header">
      <div style={{ display: "flex", alignItems: "flex-start", gap: 20 }}>
        <div>
          <p className="a2-eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <p className="a2-header-sub">{sub}</p>
        </div>
        <span className="a2-flex" />
        {right}
      </div>
    </section>
  );
}

const counts = (s: string) => {
  const total = parseInt(s, 10) || 0;
  const field = parseInt(s.match(/(\d+) field/)?.[1] ?? "0", 10);
  const online = parseInt(s.match(/(\d+) online/)?.[1] ?? "0", 10);
  return { total, field, online };
};

export function LandscapePage() {
  const { market } = useStore();
  const list = useMarketInsights();
  const comps = Array.from(new Set(useStore().insights.map((i) => i.competitor)));
  const cols: [string, string][] = [...MARKETS, ["Global", "Global"]];
  return (
    <>
      <DarkHeader eyebrow="LANDSCAPE" title="Competitor landscape"
        sub={`Where each competitor is active in Endoscopy EMEA, built from the same linked insights as the library. Showing ${marketLabel(market)}.`} />
      <main className="a2-body">
        <section className="ci-card navy" aria-label="Activity by market">
          <div className="ci-card-h"><h2>Activity by market</h2><span>Highest urgency per competitor and market · click to open the insight</span></div>
          <table className="ci-matrix">
            <thead><tr><th>Competitor</th>{cols.map(([c]) => <th key={c}>{c}</th>)}</tr></thead>
            <tbody>
              {comps.map((comp) => (
                <tr key={comp}>
                  <td><b style={{ fontWeight: 600 }}>{comp}</b></td>
                  {cols.map(([code]) => {
                    const hits = list
                      .filter((i) => i.competitor === comp && i.markets.split(", ").includes(code))
                      .sort((a, b) => URGENCY_RANK[a.urgency] - URGENCY_RANK[b.urgency]);
                    const top = hits[0];
                    return (
                      <td key={code} className={market === code ? "col-on" : ""}>
                        {top ? (
                          <Link href={`/insights/${top.id}`} className={`ci-cell a2-urg ${top.urgency.toLowerCase()}`} data-testid={`cell-${comp}-${code}`}>
                            <i className="a2-urg-dot" />{hits.length}
                          </Link>
                        ) : <span className="ci-cell-empty">·</span>}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </section>

        <div className="ci-grid2">
          {comps.map((comp) => {
            const mine = list.filter((i) => i.competitor === comp);
            const sig = mine.reduce((a, i) => a + counts(i.signalsText).total, 0);
            const mk = Array.from(new Set(mine.flatMap((i) => i.markets.split(", "))));
            return (
              <section key={comp} className="ci-card" aria-label={comp} data-testid={`card-competitor-${comp}`}>
                <div className="ci-card-h"><h2>{comp}</h2><span>{mk.join(", ") || "No activity in this market"}</span></div>
                <div className="ci-comp-stats">
                  <div><b>{mine.length}</b><small>{mine.length === 1 ? "insight" : "insights"}</small></div>
                  <div><b>{sig}</b><small>linked signals</small></div>
                  <div><b style={{ color: mine.some((i) => i.urgency === "High") ? "var(--a2-high)" : undefined }}>{mine.filter((i) => i.urgency === "High").length}</b><small>high urgency</small></div>
                </div>
                {mine.length === 0 && <div className="ci-empty"><b>Quiet here</b><p>No insights for {comp} in {marketLabel(market)}.</p></div>}
                {mine.map((i) => (
                  <Link key={i.id} href={`/insights/${i.id}`} className="ci-ilink" data-testid={`link-insight-${i.id}`}>
                    <div>
                      <b>{i.title.charAt(0).toUpperCase() + i.title.slice(1)}</b>
                      <small>
                        <UrgencyLabel urgency={i.urgency} />
                        <span>{i.category} · {i.markets} · {i.strength}</span>
                        {i.status === "sent" && <span className="a2-tag cyan">Sent</span>}
                        {i.held && <span className="a2-tag hold"><Icon d={icons.flag} small />Pricing mention</span>}
                      </small>
                    </div>
                    <Icon d={icons.right} small />
                  </Link>
                ))}
              </section>
            );
          })}
        </div>
      </main>
    </>
  );
}

/* Illustrative engagement numbers. Clearly labelled on the page. */
const ENGAGE: [string, number, number, number][] = [
  ["Italy", 9, 7, 4], ["Spain", 8, 6, 3], ["France", 7, 4, 2], ["Denmark", 5, 4, 2],
  ["Germany", 6, 5, 1], ["Netherlands", 6, 3, 1], ["United Kingdom", 7, 5, 2],
];

export function HealthPage() {
  const { insights, digest } = useStore();
  const sentNow = insights.filter((i) => i.status === "sent").length;
  const sentToday = insights.filter((i) => i.sentToday).length;
  const recips = insights.reduce((a, i) => a + i.recipients.length, 0);
  const comps = Array.from(new Set(insights.map((i) => i.competitor)));
  const intake = comps.map((c) => {
    const mine = insights.filter((i) => i.competitor === c).map((i) => counts(i.signalsText));
    return { c, field: mine.reduce((a, x) => a + x.field, 0), online: mine.reduce((a, x) => a + x.online, 0) };
  });
  const maxIntake = Math.max(...intake.map((x) => x.field + x.online));
  const tf = intake.reduce((a, x) => a + x.field, 0);
  const to = intake.reduce((a, x) => a + x.online, 0);

  return (
    <>
      <section className="a2-dark-header">
        <p className="a2-eyebrow">HEALTH DASHBOARD</p>
        <h1>How the insights are landing</h1>
        <p className="a2-header-sub">Sending activity, digest engagement and where signals come from. Engagement figures are illustrative until live tracking is connected.</p>
        <div className="a2-summary-strip" style={{ gridTemplateColumns: "repeat(4, minmax(0, 1fr))" }}>
          <div className="a2-kpi" style={{ borderLeft: 0 }}><b data-testid="text-sent-count">{sentNow}</b><span>insights sent · {sentToday} today</span></div>
          <div className="a2-kpi"><b>{recips}</b><span>people reached directly this session</span></div>
          <div className="a2-kpi new"><b>71.4%</b><span>opened the 2 Dec digest · illustrative</span></div>
          <div className="a2-kpi"><b>{digest.scheduled ? "Scheduled" : "Not sent"}</b><span>Week 50 digest</span></div>
        </div>
      </section>
      <main className="a2-body">
        <div className="ci-grid2">
          <section className="ci-card navy">
            <div className="ci-card-h"><h2>Responses by market</h2><span>2 Dec digest</span><span className="r a2-demo-tag">Illustrative data</span></div>
            <table className="ci-table">
              <thead><tr><th>Market</th><th className="num">Recipients</th><th className="num">Opened</th><th className="num">Responded</th><th>Open rate</th></tr></thead>
              <tbody>
                {ENGAGE.map(([m, r, o, re]) => (
                  <tr key={m} data-testid={`row-market-${m}`}>
                    <td>{m}</td><td className="num">{r}</td><td className="num">{o}</td><td className="num">{re}</td>
                    <td style={{ width: 140 }}><div className="ci-bar"><i className="open" style={{ width: `${(o / r) * 100}%` }} /></div></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </section>
          <section className="ci-card navy">
            <div className="ci-card-h"><h2>Signal intake by source</h2><span>{tf + to} signals in 6 insights</span></div>
            <div style={{ padding: "12px 0" }}>
              <div className="a2-legend" style={{ padding: "0 20px 8px" }}>
                <span><i className="a2-leg-dot" />Field report · {tf}</span>
                <span><i className="a2-leg-dot" style={{ background: "var(--a2-cyan)" }} />Online source · {to}</span>
              </div>
              {intake.map((x) => (
                <div key={x.c} className="ci-bar-row">
                  <span>{x.c}</span>
                  <div className="ci-bar" style={{ width: `${((x.field + x.online) / maxIntake) * 100}%` }}>
                    <i className="field" style={{ width: `${(x.field / (x.field + x.online)) * 100}%` }} />
                    <i className="online" style={{ width: `${(x.online / (x.field + x.online)) * 100}%` }} />
                  </div>
                  <b>{x.field + x.online}</b>
                </div>
              ))}
            </div>
          </section>
        </div>
        <section className="ci-card">
          <div className="ci-card-h"><h2>Sent insights</h2><span>From this session's store</span></div>
          <table className="ci-table">
            <thead><tr><th>Insight</th><th>Urgency</th><th>Sent</th><th>To</th></tr></thead>
            <tbody>
              {insights.filter((i) => i.status === "sent").map((i) => (
                <tr key={i.id}>
                  <td><Link href={`/insights/${i.id}`} style={{ fontWeight: 600 }}>{i.competitor}: {i.title}</Link></td>
                  <td><UrgencyLabel urgency={i.urgency} /></td>
                  <td>{i.sentAt}</td>
                  <td>{i.recipients.length ? i.recipients.join(", ") : "52 digest recipients"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </main>
    </>
  );
}

export function NotFoundPage() {
  return (
    <main className="ci-nf">
      <section className="a2-done-card">
        <h2>This page is not in CI Hub</h2>
        <p className="a2-done-sub">The link may be old, or the insight may have moved. Everything current is in the Insights Library.</p>
        <div style={{ textAlign: "center", marginTop: 22 }}>
          <Link href="/insights" className="a2-btn primary" data-testid="link-library">Go to Insights Library <Icon d={icons.arrowRight} small /></Link>
        </div>
      </section>
    </main>
  );
}
