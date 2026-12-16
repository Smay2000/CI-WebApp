import { useState, type ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { AiChip, Icon, icons, UrgencyLabel } from "@/a2/_shared/Shell";
import { useStore, type Insight } from "@/store/store";
import { SHORT } from "@/store/content";
import { Dropdown, Modal, useOutside } from "./Shell";

const WHEN: Record<string, string> = {
  "Fri 12 Dec · 10:00": "Friday 12 December, 10:00",
  "Fri 12 Dec · 14:00": "Friday 12 December, 14:00",
  "Mon 15 Dec · 09:00": "Monday 15 December, 09:00",
};
const GROUPS = "Field teams in 7 markets (42) · EMEA marketing leads (6) · franchise leads (4)";

function Stepper({ done }: { done: boolean }) {
  return (
    <div className="a2-stepper" aria-label="Digest steps">
      <span className="a2-step done"><span className="a2-step-dot done"><Icon d={icons.check} small /></span>Review</span>
      <span className="a2-step-line" aria-hidden="true" />
      {done
        ? <span className="a2-step done"><span className="a2-step-dot done"><Icon d={icons.check} small /></span>Send digest</span>
        : <span className="a2-step current"><span className="a2-step-dot current">2</span>Send digest</span>}
    </div>
  );
}

function ICard({ i, onRemove }: { i: Insight; onRemove?: () => void }) {
  return (
    <div className={`a2-email-icard${onRemove ? " ci-removable" : ""}`}>
      {onRemove && (
        <button type="button" className="ci-icard-x" aria-label={`Remove ${i.competitor}: ${i.title} from the digest`} title="Remove from digest"
          onClick={onRemove} data-testid={`button-remove-${i.id}`}><Icon d={icons.close} small /></button>
      )}
      <div className="a2-email-icard-meta"><UrgencyLabel urgency={i.urgency} /><span>{i.competitor}</span><span>{i.markets}</span></div>
      <h4>{i.cardTitle}</h4>
      <p>What it means: {i.summary}</p>
    </div>
  );
}

function InfoPill({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useOutside(open, () => setOpen(false));
  return (
    <div className="ci-dd-wrap" ref={ref}>
      <button type="button" className="a2-select-pill" onClick={() => setOpen((o) => !o)}>{label}<Icon d={icons.down} small /></button>
      {open && <div className="ci-menu" style={{ width: 300 }}>{children}</div>}
    </div>
  );
}

export function DigestPage() {
  const { digest, setDigest, insights, schedule, setSelection } = useStore();
  const [, nav] = useLocation();
  const [confirm, setConfirm] = useState(false);
  const [test, setTest] = useState(false);
  const [editing, setEditing] = useState(false);
  const sel = insights.filter((i) => digest.selection.includes(i.id) && !i.held);
  const franchise = sel.filter((i) => i.franchise !== "Company level");
  const company = sel.filter((i) => i.franchise === "Company level");
  const subcats = Array.from(new Set(franchise.map((i) => i.franchise)));
  const held = insights.filter((i) => i.held).length;
  const bulletIds = sel.map((i) => i.id).filter((id) => digest.bullets[id] !== undefined);
  const remove = editing ? (id: string) => () => setSelection(digest.selection.filter((x) => x !== id)) : () => undefined;

  return (
    <>
      <div className="a2-digest-page-head">
        <Link href="/insights" className="a2-back-link" data-testid="link-back"><Icon d={icons.arrowLeft} small />Insights Library</Link>
        <div className="a2-digest-title-row">
          <div>
            <h1>Week 50 digest</h1>
            <p>Compiled from this week's reviewed insights. Check how recipients will see it before sending.</p>
          </div>
          <Stepper done={digest.scheduled} />
        </div>
      </div>
      <main className="a2-body" style={{ paddingTop: 0 }}>
        {digest.scheduled && (
          <div className="a2-banner info">
            <b>Already scheduled for {WHEN[digest.when]}</b>
            <span>Changes you make here are included when it goes out.</span>
            <span className="a2-flex" />
            <Link href="/digest/scheduled" className="a2-link">View schedule</Link>
          </div>
        )}
        <section className="a2-settings-bar" aria-label="Digest send settings">
          <div className="a2-setting">
            <label>WHEN</label>
            <Dropdown className="a2-select-pill" label={digest.when} heading="Send on" value={digest.when}
              options={Object.keys(WHEN).map((w) => ({ value: w, label: w }))} onChange={(v) => setDigest({ when: v })} testId="dropdown-when" />
          </div>
          <div className="a2-setting">
            <label>CHANNEL</label>
            <InfoPill label="Email">
              <p className="ci-menu-h">Channel</p>
              <button type="button" className="on"><span className="tick"><Icon d={icons.check} small /></span>Email</button>
              <p className="ci-menu-note">Each email links to the manager's dashboard. Email is the only channel for this digest.</p>
            </InfoPill>
          </div>
          <div className="a2-setting">
            <label>RECIPIENTS</label>
            <InfoPill label="52 recipients · 3 groups">
              <p className="ci-menu-h">Recipient groups</p>
              {[["Field teams in 7 markets", 42], ["EMEA marketing leads", 6], ["Franchise leads", 4]].map(([g, n]) => (
                <button key={g} type="button" className="on"><span className="tick"><Icon d={icons.check} small /></span>{g}<span className="cnt">{n}</span></button>
              ))}
            </InfoPill>
          </div>
          <div className="a2-setting">
            <label>INSIGHTS</label>
            <button type="button" className="a2-select-pill" onClick={() => nav("/insights?view=select&keep=1")} data-testid="button-change-selection">
              {sel.length} selected<Icon d={icons.down} small />
            </button>
          </div>
          <span className="a2-flex" />
          <div className="ci-dd-wrap">
            <button type="button" className="a2-btn outline" onClick={() => setTest(true)} data-testid="button-send-test">Send a test to me</button>
            {test && (
              <div className="ci-pop-note" role="status">
                <b><span className="a2-toast-ic"><Icon d={icons.check} small /></span>Test sent to your inbox</b>
                <p style={{ marginTop: 6 }}>Only you get it, from CI Lead, EMEA Endoscopy. Recipients see nothing until you send the digest.</p>
                <button type="button" className="a2-link" style={{ marginTop: 8 }} onClick={() => setTest(false)}>OK</button>
              </div>
            )}
          </div>
          <button type="button" className="a2-btn primary" onClick={() => setConfirm(true)} disabled={sel.length === 0 || digest.scheduled} data-testid="button-send-digest">
            <Icon d={icons.send} small />{digest.scheduled ? "Scheduled" : "Send digest"}
          </button>
        </section>

        <section className="a2-email-wrap" aria-label="Email preview">
          <div className="a2-email-meta-bar">
            <AiChip soft>AI-drafted</AiChip>
            <span>Email preview · as recipients will see it</span>
            <span className="a2-flex" />
            <span>Reviewed by CI Lead</span>
            <button type="button" className={`a2-btn sm ${editing ? "primary" : "outline"}`} onClick={() => setEditing((e) => !e)} data-testid="button-edit-text">
              <Icon d={editing ? icons.check : icons.pencil} small />{editing ? "Done editing" : "Edit text"}
            </button>
          </div>
          <article className="a2-email-card">
            <dl className="a2-envelope">
              <dt>From</dt><dd>CI Lead, EMEA Endoscopy</dd>
              <dt>To</dt><dd>Field teams, EMEA marketing leads, franchise leads (52)</dd>
              <dt>Subject</dt>
              <dd>{editing
                ? <input className="a2-input" value={digest.subject} onChange={(e) => setDigest({ subject: e.target.value })} data-testid="input-subject" />
                : <strong>{digest.subject}</strong>}</dd>
            </dl>
            <div className="a2-email-banner">
              <p className="a2-eyebrow">CI HUB · COMPETITIVE INTELLIGENCE DIGEST</p>
              <h2>Week 50 · 7 to 13 December 2026</h2>
              <p>Endoscopy EMEA</p>
            </div>
            <div className="a2-email-body">
              <div>
                <p className="a2-exec-label">EXECUTIVE SUMMARY</p>
                {editing
                  ? <textarea className="ci-edit-area" style={{ marginTop: 8 }} rows={2} value={digest.intro} onChange={(e) => setDigest({ intro: e.target.value })} data-testid="input-intro" />
                  : <p className="a2-exec-intro">{digest.intro}</p>}
                <ul className="a2-exec-list">
                  {bulletIds.map((id) => (
                    <li key={id}>
                      {editing
                        ? <textarea className="ci-edit-area" rows={2} value={digest.bullets[id]} onChange={(e) => setDigest({ bullets: { ...digest.bullets, [id]: e.target.value } })} />
                        : digest.bullets[id]}
                    </li>
                  ))}
                </ul>
              </div>
              {franchise.length > 0 && (
                <div>
                  <div className="a2-email-sec-title"><h3>Franchise level</h3><span>{franchise.length} {franchise.length === 1 ? "insight" : "insights"}</span></div>
                  {subcats.map((s) => (
                    <div key={s}>
                      <p className="a2-email-subcat">{s}</p>
                      <div className="a2-email-cards">{franchise.filter((i) => i.franchise === s).map((i) => <ICard key={i.id} i={i} onRemove={remove(i.id)} />)}</div>
                    </div>
                  ))}
                </div>
              )}
              {company.length > 0 && (
                <div>
                  <div className="a2-email-sec-title"><h3>Company level</h3><span>{company.length} {company.length === 1 ? "insight" : "insights"}</span></div>
                  <div className="a2-email-cards">{company.map((i) => <ICard key={i.id} i={i} onRemove={remove(i.id)} />)}</div>
                </div>
              )}
              {sel.length === 0 && <div className="ci-empty"><b>No insights selected</b><p>Pick at least one insight to build the digest.</p></div>}
              <div className="a2-email-cta">
                <span className="a2-btn primary" style={{ cursor: "default" }}>Go to your dashboard →</span>
                <p>See the insights for your market and tell us how you responded.</p>
              </div>
              <p className="a2-email-foot">
                Reviewed by CI Lead, 8 Dec 2026 · Summaries drafted with AI and checked by a person · Internal use only · Expires 8 Jan 2027
              </p>
            </div>
          </article>
        </section>
      </main>
      {confirm && (
        <Modal top>
          <div className="a2-modal wide" role="dialog" aria-modal="true" aria-labelledby="ci-confirm-title">
            <h3 id="ci-confirm-title">Send the Week 50 digest?</h3>
            <p>Check the details. Once it has gone out, it cannot be recalled.</p>
            <dl className="a2-facts">
              {([
                ["When", WHEN[digest.when], "Scheduled. You can still edit the text until then."],
                ["To", "52 recipients", "Field teams in 7 markets (42), EMEA marketing leads (6), franchise leads (4)"],
                ["Contains", `${sel.length} ${sel.length === 1 ? "insight" : "insights"}`, sel.map((i) => SHORT[i.id]).join(" · ")],
                ["Channel", "Email, with a link to each manager's dashboard"],
              ] as [string, string, string?][]).map(([k, v, s]) => (
                <div key={k}><dt>{k}</dt><dd><b>{v}</b>{s && <small>{s}</small>}</dd></div>
              ))}
            </dl>
            {held > 0 && <p className="a2-amber-note">1 insight is held for a pricing review and is not included.</p>}
            <div className="a2-modal-acts">
              <button type="button" className="a2-btn sm primary" onClick={() => { schedule(); nav("/digest/scheduled"); }} data-testid="button-proceed">Proceed</button>
              <span className="a2-flex" />
              <button type="button" className="a2-link plain" onClick={() => setConfirm(false)} data-testid="button-back">Back</button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}

export function ScheduledPage() {
  const { digest, insights } = useStore();
  const [, nav] = useLocation();
  const sel = insights.filter((i) => digest.selection.includes(i.id) && !i.held);
  const day = WHEN[digest.when].split(", ")[0];
  const n = sel.length;
  const rows: [string, string][] = [
    ["To", GROUPS],
    ["Contains", `${n} ${n === 1 ? "insight" : "insights"}: ${sel.map((i) => SHORT[i.id]).join(" · ")}`],
    ["Scheduled by", `CI Lead, today at ${digest.scheduledAt ?? "11:42"}`],
  ];
  const next = [
    `You can still edit it until ${day.split(" ")[0]} ${WHEN[digest.when].split(", ")[1]}.`,
    "Recipients get the email with a link to their dashboard.",
    `The ${n === 4 ? "four" : n} insights are marked "Sent" in the Insights Library once it goes out.`,
    "Opens and responses show up in the Health dashboard.",
  ];
  if (!digest.scheduled) {
    return (
      <main className="ci-nf">
        <section className="a2-done-card">
          <h2>No digest scheduled</h2>
          <p className="a2-done-sub">The Week 50 digest is not scheduled. Review it and send it when it is ready.</p>
          <div style={{ textAlign: "center", marginTop: 22 }}>
            <button type="button" className="a2-btn primary" onClick={() => nav("/digest")} data-testid="button-go-digest">Review the digest <Icon d={icons.arrowRight} small /></button>
          </div>
        </section>
      </main>
    );
  }
  return (
    <>
      <div className="a2-digest-page-head">
        <Link href="/insights" className="a2-back-link"><Icon d={icons.arrowLeft} small />Insights Library</Link>
        <div className="a2-digest-title-row">
          <div><h1>Week 50 digest</h1><p>Scheduled. Nothing more to do until {day.split(" ")[0]}.</p></div>
          <Stepper done />
        </div>
      </div>
      <main className="a2-body" style={{ paddingTop: 8 }}>
        <section className="a2-done-card" aria-labelledby="ci-done-title">
          <span className="a2-done-ic"><Icon d={icons.check} /></span>
          <h2 id="ci-done-title">Digest scheduled</h2>
          <p className="a2-done-sub">The Week 50 digest goes out on {day} at {WHEN[digest.when].split(", ")[1]} to 52 recipients.</p>
          <dl className="a2-facts">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd><b>{v}</b></dd></div>)}</dl>
          <h3 className="a2-next-h">What happens next</h3>
          <ul className="a2-next">{next.map((x) => <li key={x}>{x}</li>)}</ul>
          <div style={{ display: "flex", justifyContent: "center", gap: 10, marginTop: 22 }}>
            <button type="button" className="a2-btn primary" onClick={() => nav("/insights")} data-testid="button-back-library">Back to Insights Library <Icon d={icons.arrowRight} small /></button>
          </div>
        </section>
      </main>
    </>
  );
}

export function PreviousDigestPage() {
  const { insights } = useStore();
  const [, nav] = useLocation();
  const sent = insights.filter((i) => i.sentAt === "2 Dec digest");
  const rows: [string, string][] = [
    ["To", GROUPS],
    ["Contained", `${sent.length} ${sent.length === 1 ? "insight" : "insights"}: ${sent.map((i) => SHORT[i.id]).join(" · ")}`],
    ["Sent by", "CI Lead, 2 Dec"],
  ];
  return (
    <>
      <div className="a2-digest-page-head">
        <Link href="/insights" className="a2-back-link"><Icon d={icons.arrowLeft} small />Insights Library</Link>
        <div className="a2-digest-title-row">
          <div><h1>Previous digest</h1><p>Sent on 2 Dec to 52 recipients.</p></div>
        </div>
      </div>
      <main className="a2-body" style={{ paddingTop: 8 }}>
        <section className="a2-done-card" aria-label="Previous digest">
          <dl className="a2-facts">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd><b>{v}</b></dd></div>)}</dl>
          <h3 className="a2-next-h">Insights in this digest</h3>
          {sent.map((i) => (
            <div key={i.id} className="ci-prev-icard">
              <ICard i={i} />
              <button type="button" className="a2-btn sm outline" onClick={() => nav(`/insights/${i.id}`)} data-testid={`button-view-${i.id}`}>View</button>
            </div>
          ))}
          <div style={{ display: "flex", justifyContent: "center", marginTop: 22 }}>
            <button type="button" className="a2-btn primary" onClick={() => nav("/insights")} data-testid="button-back-library">Back to Insights Library <Icon d={icons.arrowRight} small /></button>
          </div>
        </section>
      </main>
    </>
  );
}
