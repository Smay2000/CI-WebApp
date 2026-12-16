import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Redirect, useLocation, useSearch } from "wouter";
import type { Strength, Urgency } from "@/a2/_shared/data";
import { Icon, icons, StrengthRings } from "@/a2/_shared/Shell";
import { ConvergenceChart, HoldNotice, LockedSend, PictureSection, type Metric } from "@/a2/_shared/Drawer";
import { DEFAULT_NEW, useStore, type Insight } from "@/store/store";
import { CONTENT, ORDER, type Sig } from "@/store/content";
import { AppShell, Dropdown, Modal, useOutside } from "./Shell";
import { LeadWorkspace } from "./Workspace";
import { LibraryContent } from "./Library";
import { DashboardContent } from "./Dashboard";

const OLD = "came in at about [PRICE] per unit";

type Panel = "send" | "edit" | "resend" | "public";

/* Where closing a card returns to: the RSM dashboard (or its all-insights view), else the library. */
function rsmHome(role: string | null, search: string) {
  if (role !== "rsm") return "/insights";
  const f = new URLSearchParams(search).get("f");
  return f ? `/dashboard?f=${f}` : "/dashboard";
}

function LevelBars({ level, color }: { level: number; color: string }) {
  return (
    <svg className="ci-level-bars" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
      {[0, 1, 2].map((i) => (
        <rect key={i} x={1 + i * 6} y={12 - i * 5} width="4" height={6 + i * 5} rx="1"
          fill={color} opacity={i < level ? 1 : 0.25} />
      ))}
    </svg>
  );
}

function Head({
  pos, noNav, onClose, onPrev, onNext, unsaved, onSave, toast, tags, title, meta, notice, metrics, actions,
}: {
  actions?: ReactNode;
  pos: string; noNav?: boolean; onClose?: () => void; onPrev: () => void; onNext: () => void; unsaved: boolean; onSave: () => void;
  toast?: ReactNode; tags: ReactNode; title: string; meta: string; notice?: ReactNode; metrics: Metric[];
}) {
  return (
    <header className="a2-drawer-head">
      <div className="a2-drawer-nav">
        <span className="a2-drawer-pos" data-testid="text-position">{pos}</span>
        {unsaved && <span className="a2-unsaved">1 unsaved edit</span>}
        <span className="a2-flex" />
        {unsaved && <button type="button" className="a2-btn sm light" onClick={onSave} data-testid="button-save-edits">Save edits</button>}
        {actions}
        {!noNav && <button type="button" className="a2-sq-btn" aria-label="Previous insight" onClick={onPrev} data-testid="button-prev"><Icon d={icons.left} small /></button>}
        {!noNav && <button type="button" className="a2-sq-btn" aria-label="Next insight" onClick={onNext} data-testid="button-next"><Icon d={icons.right} small /></button>}
        {onClose && <button type="button" className="a2-sq-btn" aria-label="Close insight card" onClick={onClose} data-testid="button-close-card"><Icon d={icons.close} small /></button>}
      </div>
      {toast}
      <div className="a2-drawer-tags">{tags}</div>
      <h2 data-testid="text-card-title">{title}</h2>
      <p className="a2-drawer-meta">{meta}</p>
      {notice}
      <div className="a2-metrics">
        {metrics.map((m) => (
          <div key={m.label} className="a2-metric">
            <small>{m.label}</small>
            <div className={`a2-metric-val${m.tone ? ` ${m.tone}` : ""}`}>
              {m.label === "Urgency" && <LevelBars level={m.value === "High" ? 3 : m.value === "Medium" ? 2 : 1} color={m.tone === "high" ? "#FF7875" : m.tone === "medium" ? "#F5B041" : "#94A3B8"} />}
              {m.label === "Strength" && <LevelBars level={m.value === "Strong" ? 3 : m.value === "Moderate" ? 2 : 1} color="#4CE0F5" />}
              {m.value}
            </div>
            <p>{m.note}</p>
          </div>
        ))}
      </div>
    </header>
  );
}

function SignalList({ rows }: { rows: { n: number; source: string; text: ReactNode; meta: string; market: string; marketAccent?: boolean }[] }) {
  return (
    <div className="a2-signals-list">
      {rows.map((s) => (
        <div key={s.n} className="a2-signal-row" data-testid={`signal-${s.n}`}>
          <span className="a2-sig-num">{s.n}</span>
          <span className="a2-sig-src">{s.source}</span>
          <span className="a2-sig-text">{s.text}</span>
          <span className="a2-sig-right">
            <span className={`a2-tag market`}>{s.market}</span>
            <span>{s.meta}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

function RecipientField({ list, setList, autoFocus, label = "Suggested" }: { list: string[]; setList: (l: string[]) => void; autoFocus?: boolean; label?: string }) {
  const [to, setTo] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { if (autoFocus) inputRef.current?.focus(); }, [autoFocus]);
  const add = () => {
    const v = to.trim();
    if (!v) { inputRef.current?.focus(); return; }
    if (!list.includes(v)) setList([...list, v]);
    setTo("");
  };
  return (
    <>
      <label className="a2-field-label" htmlFor="ci-to">To</label>
      <input id="ci-to" ref={inputRef} type="text" className="a2-input" placeholder="Name, team or email" value={to}
        onChange={(e) => setTo(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); add(); } }} data-testid="input-to" />
      <p className="ci-help">Add people by role, for example "Marketing manager, Germany".</p>
      {list.length > 0 && <p className="a2-field-label">{label}</p>}
      <div className="a2-chips">
        {list.map((role) => (
          <span key={role} className="a2-chip">
            {role}
            <button type="button" aria-label={`Remove ${role}`} onClick={() => setList(list.filter((r) => r !== role))}><Icon d={icons.close} small /></button>
          </span>
        ))}
      </div>
      <button type="button" className="a2-add-link" onClick={add} data-testid="button-add-person">+ Add a person</button>
    </>
  );
}

function SendPanel({ ins, onSend, sending, autoFocus, unlocked, suggested }: { ins: Insight; onSend: (r: string[], m: string) => void; sending: boolean; autoFocus: boolean; unlocked?: ReactNode; suggested?: string[] }) {
  const c = CONTENT[ins.id];
  const [list, setList] = useState(suggested ?? c.suggested);
  const [message, setMessage] = useState("");
  return (
    <section className="a2-panel tint" aria-label="Send this insight">
      <h3>Send this insight</h3>
      {unlocked}
      <RecipientField list={list} setList={setList} autoFocus={autoFocus} />
      <div className="a2-field-label" style={{ marginTop: 14 }}>
        <label htmlFor="ci-msg">Message</label>
        <button type="button" className="a2-ai-chip soft" onClick={() => setMessage(c.draft)} data-testid="button-draft-ai"><Icon d={icons.spark} small />Draft with AI</button>
      </div>
      <textarea id="ci-msg" className="a2-textarea" placeholder="Write a message to go with this insight" value={message} onChange={(e) => setMessage(e.target.value)} data-testid="input-message" />
      <button type="button" className="a2-btn primary wide" style={{ marginTop: 12 }} onClick={() => onSend(list, message)} disabled={sending || list.length === 0} data-testid="button-send-insight">
        {sending ? <span className="a2-spin" aria-label="Sending" /> : <Icon d={icons.send} small />}
        Send this insight now
      </button>
    </section>
  );
}

function SentBox({ ins, onResend }: { ins: Insight; onResend: () => void }) {
  const digestOnly = ins.recipients.length === 0;
  return (
    <section className="a2-panel sent" aria-label="Sent">
      <h3><span className="a2-sent-ic"><Icon d={icons.check} small /></span>{digestOnly ? "Sent in the 2 Dec digest" : `Sent to ${ins.recipients.length} ${ins.recipients.length === 1 ? "person" : "people"}`}</h3>
      <p className="a2-sent-meta">{digestOnly ? "2 Dec, 10:00 · by email, to 52 recipients" : `${ins.sentAt} · by email, from CI Lead`}</p>
      {!digestOnly && <div className="a2-chips">{ins.recipients.map((r) => <span key={r} className="a2-chip plain">{r}</span>)}</div>}
      {ins.sentMessage && <p className="a2-sent-msg">{ins.sentMessage}</p>}
      <button type="button" className="a2-btn outline wide" style={{ marginTop: 12 }} onClick={onResend} data-testid="button-send-someone-else">Send to someone else</button>
    </section>
  );
}

function ResendPanel({ ins, onClose }: { ins: Insight; onClose: () => void }) {
  const { resend } = useStore();
  const [list, setList] = useState<string[]>([]);
  const [message, setMessage] = useState(ins.sentMessage);
  return (
    <section className="ci-subpanel" aria-label="Send to someone else">
      <h3>Send to someone else<button type="button" className="ci-x" aria-label="Close" onClick={onClose}><Icon d={icons.close} small /></button></h3>
      <p className="ci-help">Already sent to {ins.recipients.length ? ins.recipients.join(", ") : "the 2 Dec digest list"}. New people get the same card.</p>
      <RecipientField list={list} setList={setList} autoFocus label="Adding" />
      <label className="a2-field-label" htmlFor="ci-remsg" style={{ marginTop: 14 }}>Message</label>
      <textarea id="ci-remsg" className="a2-textarea" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="Write a message to go with this insight" />
      <div className="ci-acts">
        <button type="button" className="a2-btn sm primary" disabled={list.length === 0} onClick={() => { resend(ins.id, list, message); onClose(); }} data-testid="button-resend">
          <Icon d={icons.send} small />Send to {list.length || ""} {list.length === 1 ? "person" : "people"}
        </button>
        <span className="a2-flex" />
        <button type="button" className="a2-link plain" onClick={onClose}>Cancel</button>
      </div>
    </section>
  );
}

function EditPanel({ ins, onClose }: { ins: Insight; onClose: () => void }) {
  const { update } = useStore();
  const [title, setTitle] = useState(ins.cardTitle);
  const [summary, setSummary] = useState(ins.summary);
  const [urgency, setUrgency] = useState<Urgency>(ins.urgency);
  const [strength, setStrength] = useState<Strength>(ins.strength);
  const [category, setCategory] = useState(ins.category);
  const [markets, setMarkets] = useState(ins.markets);
  const original = ins.signals ?? CONTENT[ins.id].signals;
  const [sigs, setSigs] = useState<Sig[]>(original);
  const removed = original.length - sigs.length;
  const setSigText = (n: number, text: string) => setSigs((l) => l.map((x) => (x.n === n ? { ...x, text } : x)));
  const isPrice = (t: string) => /[€$£]\s?\d|\d+\s?(eur|euro|gbp)/i.test(t);
  const priceLike = isPrice(title + summary + sigs.filter((x) => x.text !== "__CLIPS3__").map((x) => x.text).join(" "));
  const emptySig = sigs.some((x) => !x.text.trim());
  return (
    <section className="ci-subpanel ci-edit-panel" aria-label="Edit insight card">
      <h3>Edit insight card<button type="button" className="ci-x" aria-label="Close" onClick={onClose}><Icon d={icons.close} small /></button></h3>
      <label className="a2-field-label" htmlFor="ci-et">Title</label>
      <textarea id="ci-et" className="a2-textarea" style={{ height: 64 }} value={title} onChange={(e) => setTitle(e.target.value)} data-testid="input-edit-title" />
      <label className="a2-field-label" htmlFor="ci-es">Summary · what it means</label>
      <textarea id="ci-es" className="a2-textarea" value={summary} onChange={(e) => setSummary(e.target.value)} data-testid="input-edit-summary" />
      <p className="a2-field-label">Urgency</p>
      <div className="ci-seg-sm">
        {(["High", "Medium", "Low"] as Urgency[]).map((u) => (
          <button key={u} type="button" className={urgency === u ? "on" : ""} onClick={() => setUrgency(u)} data-testid={`button-urgency-${u}`}>{u}</button>
        ))}
      </div>
      <p className="a2-field-label">Strength of evidence</p>
      <div className="ci-seg-sm">
        {(["Strong", "Moderate", "Weak"] as Strength[]).map((v) => (
          <button key={v} type="button" className={strength === v ? "on" : ""} onClick={() => setStrength(v)} data-testid={`button-strength-${v}`}>{v}</button>
        ))}
      </div>
      <label className="a2-field-label" htmlFor="ci-ec">Topic tag</label>
      <input id="ci-ec" className="a2-input" value={category} onChange={(e) => setCategory(e.target.value)} data-testid="input-edit-topic" />
      <label className="a2-field-label" htmlFor="ci-em">Market tags</label>
      <input id="ci-em" className="a2-input" value={markets} onChange={(e) => setMarkets(e.target.value)} data-testid="input-edit-markets" />
      <div className="a2-field-label ci-sig-edit-h">
        <span>Signals · {sigs.length}</span>
        {removed > 0 && <button type="button" className="a2-link plain" onClick={() => setSigs(original)} data-testid="button-restore-signals">Restore {removed} removed</button>}
      </div>
      <p className="ci-help" style={{ marginTop: 0 }}>Edit the wording or remove signals that are not relevant.</p>
      <div className="ci-sig-edit-list">
        {sigs.map((x) => (
          <div key={x.n} className="ci-sig-edit" data-testid={`edit-signal-${x.n}`}>
            <div className="ci-sig-edit-top">
              <span className="a2-sig-num">{x.n}</span>
              <b>{x.source}</b>
              <span className="ci-sig-edit-meta">{x.meta}</span>
              {x.text !== "__CLIPS3__" && (
                <button type="button" className="ci-x" aria-label={`Remove signal ${x.n}`} title="Remove signal"
                  onClick={() => setSigs((l) => l.filter((y) => y.n !== x.n))} data-testid={`button-remove-signal-${x.n}`}><Icon d={icons.close} small /></button>
              )}
            </div>
            {x.text === "__CLIPS3__" ? (
              <p className="ci-help" style={{ margin: "4px 0 0" }}>Has a competitor price. Fix it from the highlight in the Signals tab.</p>
            ) : (
              <textarea className="a2-textarea ci-sig-edit-text" value={x.text} onChange={(e) => setSigText(x.n, e.target.value)} aria-label={`Signal ${x.n} text`} data-testid={`input-signal-${x.n}`} />
            )}
          </div>
        ))}
        {sigs.length === 0 && <p className="ci-help">No signals left. Restore at least one to save.</p>}
      </div>
      {priceLike && <p className="a2-locked" style={{ marginTop: 10 }}><Icon d={icons.flag} small />This looks like a price. Use [PRICE] instead.</p>}
      <div className="ci-acts">
        <button type="button" className="a2-btn sm primary" disabled={!title.trim() || priceLike || emptySig || sigs.length === 0}
          onClick={() => { update(ins.id, { cardTitle: title.trim(), summary, urgency, strength, category, markets, signals: sigs }); onClose(); }} data-testid="button-save-card">Save changes</button>
        <span className="a2-flex" />
        <button type="button" className="a2-link plain" onClick={onClose}>Cancel</button>
      </div>
    </section>
  );
}

function PublicPanel({ onClose }: { onClose: () => void }) {
  const { markPublic } = useStore();
  const [url, setUrl] = useState("");
  const ok = /^https?:\/\/\S+\.\S+/.test(url.trim());
  return (
    <section className="ci-subpanel" aria-label="Add a public source">
      <h3>Add a public source<button type="button" className="ci-x" aria-label="Close" onClick={onClose}><Icon d={icons.close} small /></button></h3>
      <p className="ci-help">A price can only be shared if anyone can see it. Link the public page that shows it, for example a published tender award.</p>
      <label className="a2-field-label" htmlFor="ci-url">Public source link</label>
      <input id="ci-url" className="a2-input" placeholder="https://" value={url} onChange={(e) => setUrl(e.target.value)} autoFocus data-testid="input-public-url" />
      <p className="ci-help">The price stays shown as [PRICE] in CI Hub either way.</p>
      <div className="ci-acts">
        <button type="button" className="a2-btn sm primary" disabled={!ok} onClick={() => { markPublic(url.trim()); onClose(); }} data-testid="button-confirm-public">Add source and clear hold</button>
        <span className="a2-flex" />
        <button type="button" className="a2-link plain" onClick={onClose}>Cancel</button>
      </div>
    </section>
  );
}

function AllSignals({ sigs, total, onBack }: { sigs: Sig[]; total: number; onBack: () => void }) {
  const [kind, setKind] = useState<"" | "field" | "online">("");
  const [market, setMarket] = useState("");
  const markets = Array.from(new Set(sigs.map((s) => s.market)));
  const rows = sigs.filter((s) => (!kind || s.kind === kind) && (!market || s.market === market));
  return (
    <>
      <div className="a2-sec-head" style={{ marginTop: 22 }}>
        <span>All signals</span>
        <span className="a2-sec-meta">{rows.length} of {total} · <button type="button" onClick={onBack} data-testid="button-key-signals">Key signals only</button></span>
      </div>
      <div className="ci-filters-bar">
        {([["", "All"], ["field", "Field"], ["online", "Online"]] as const).map(([k, l]) => (
          <button key={l} type="button" className={`ci-chipbtn${kind === k ? " on" : ""}`} onClick={() => setKind(k)} data-testid={`filter-kind-${l}`}>{l}</button>
        ))}
        <span className="a2-flex" />
        <Dropdown className="a2-dd" label={market || "Market"} heading="Market" allLabel="All markets" value={market} onChange={setMarket} right
          options={markets.map((m) => ({ value: m, label: m, count: sigs.filter((s) => s.market === m).length }))} />
      </div>
      <div style={{ marginTop: 10 }}>
        {rows.length ? <SignalList rows={sigs.filter((s) => rows.includes(s))} /> : <div className="a2-signals-list"><div className="ci-empty"><b>No signals here</b><p>Try another source type or market.</p></div></div>}
      </div>
    </>
  );
}

/* In the CI Lead three-pane view the card sits in the right pane: the list decides the order, and send/edit open as popovers. */
export interface PaneNav { order: string[]; hrefFor: (id: string) => string; onClose: () => void }

export function CardBody({ ins, autoSend, guard, pane }: { ins: Insight; autoSend: boolean; guard: (fn: () => void) => void; pane?: PaneNav }) {
  const store = useStore();
  const [, nav] = useLocation();
  const c = CONTENT[ins.id];
  const isClips = ins.id === "microtech-clips";
  const stage = store.hold;
  const [panel, setPanel] = useState<Panel>("send");
  const [allSigs, setAllSigs] = useState(false);
  const [tab, setTab] = useState<"overview" | "signals">("overview");
  const [popOpen, setPopOpen] = useState((!!pane || store.role === "rsm") && autoSend);
  const popRef = useOutside(popOpen, () => { if (!document.querySelector(".ci-pop-portal")) setPopOpen(false); });
  const [sending, setSending] = useState(false);
  const [toast, setToast] = useState<number>(0);
  const [hover, setHover] = useState(false);
  const [editing, setEditing] = useState(false);
  const [editText, setEditText] = useState(DEFAULT_NEW);
  const [flash, setFlash] = useState(false);
  const timers = useRef<number[]>([]);
  const hoverT = useRef<number | undefined>(undefined);
  const markRef = useRef<HTMLElement | null>(null);
  const [popPos, setPopPos] = useState<{ top: number; left: number; above: boolean } | null>(null);
  useLayoutEffect(() => {
    if (!hover) { setPopPos(null); return; }
    const place = () => {
      const r = markRef.current?.getBoundingClientRect();
      if (!r) return;
      const above = r.top > 280;
      setPopPos({ top: above ? r.top - 10 : r.bottom + 10, left: Math.max(12, Math.min(r.left, window.innerWidth - 336)), above });
    };
    place();
    window.addEventListener("scroll", place, true);
    window.addEventListener("resize", place);
    return () => { window.removeEventListener("scroll", place, true); window.removeEventListener("resize", place); };
  }, [hover]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const isRsm = store.role === "rsm";
  const order = pane ? pane.order : ORDER.filter((id) => store.insights.some((i) => i.id === id));
  const idx = order.indexOf(ins.id);
  const go = (d: number) => {
    if (idx < 0 || order.length === 0) return;
    const id = order[(idx + d + order.length) % order.length];
    guard(() => nav(pane ? pane.hrefFor(id) : `/insights/${id}`));
  };
  const home = rsmHome(store.role, window.location.search);
  const close = () => guard(() => nav(home));

  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || document.querySelector(".a2-modal")) return;
      if (pane) { if (!popOpen && !document.querySelector(".ci-pop-portal, .ci-menu")) pane.onClose(); return; }
      if (popOpen) { setPopOpen(false); return; }
      close();
    };
    document.addEventListener("keydown", k);
    return () => document.removeEventListener("keydown", k);
  });

  const send = (r: string[], m: string) => {
    setSending(true);
    timers.current.push(window.setTimeout(() => {
      setSending(false);
      store.send(ins.id, r, m);
      const t = Date.now();
      setToast(t);
      timers.current.push(window.setTimeout(() => setToast((cur) => (cur === t ? 0 : cur)), 6000));
    }, 600));
  };

  /* A regional sales manager can forward a cleared insight to their team. It does not change the insight's status for the CI Lead. */
  const [rsmSent, setRsmSent] = useState(0);
  const rsmSend = (r: string[]) => {
    setSending(true);
    timers.current.push(window.setTimeout(() => {
      setSending(false);
      setPopOpen(false);
      setRsmSent(r.length);
      timers.current.push(window.setTimeout(() => setRsmSent(0), 6000));
    }, 600));
  };

  const apply = (text: string) => {
    store.applyEdit(text);
    setHover(false);
    setEditing(false);
    setFlash(true);
    timers.current.push(window.setTimeout(() => setFlash(false), 700));
  };

  const enter = () => { window.clearTimeout(hoverT.current); hoverT.current = window.setTimeout(() => setHover(true), 150); };
  const leave = () => { window.clearTimeout(hoverT.current); if (!editing) hoverT.current = window.setTimeout(() => setHover(false), 120); };

  const signal3 =
    stage === "held" ? (
      <span className="a2-hl-wrap" onMouseEnter={enter} onMouseLeave={leave} onClick={() => setHover(true)}>
        A procurement lead said Micro-Tech's clip bid <mark ref={markRef} className="a2-mark-price" tabIndex={0} onFocus={() => setHover(true)} data-testid="mark-price">{OLD}</mark> in the latest tender.
        {hover && popPos && createPortal(
          <div className="ci-pop-portal">
          <div className={`a2-suggest-pop ci-pop-fixed${popPos.above ? " above" : ""}`} style={{ top: popPos.top, left: popPos.left }}
            role="dialog" aria-label="Suggested wording" onClick={(e) => e.stopPropagation()} onMouseEnter={enter} onMouseLeave={leave}>
            <p className="a2-suggest-title"><Icon d={icons.flag} small />Competitor price, not public</p>
            <p className="a2-suggest-label">{editing ? "YOUR WORDING" : "SUGGESTED WORDING"}</p>
            {editing ? (
              <div className="ci-inline-edit">
                <textarea className="ci-edit-area" rows={2} value={editText} onChange={(e) => setEditText(e.target.value)} autoFocus data-testid="input-wording" />
                {editText.includes("[PRICE]") && <p className="ci-help">Remove [PRICE] to clear the hold.</p>}
              </div>
            ) : (
              <p className="a2-suggest-text">… Micro-Tech <mark className="a2-mark-new">{DEFAULT_NEW}</mark> in the latest tender.</p>
            )}
            <div className="a2-suggest-acts">
              <button type="button" className="a2-btn sm primary" disabled={editing && (!editText.trim() || editText.includes("[PRICE]"))}
                onClick={() => apply(editing ? editText.trim() : DEFAULT_NEW)} data-testid="button-apply">Apply</button>
              {editing
                ? <button type="button" className="a2-btn sm outline" onClick={() => { setEditing(false); setEditText(DEFAULT_NEW); }}>Cancel</button>
                : <button type="button" className="a2-btn sm outline" onClick={() => setEditing(true)} data-testid="button-edit-wording">Edit</button>}
              <button type="button" className="a2-link plain" onClick={() => { setHover(false); setPanel("public"); setPopOpen(true); }} data-testid="button-is-public">It is public</button>
            </div>
          </div>
          </div>,
          document.body,
        )}
      </span>
    ) : stage === "public" ? (
      <>A procurement lead said Micro-Tech's clip bid {OLD} in the latest tender. <span className="a2-tag green" style={{ marginLeft: 4 }}>Public source added</span></>
    ) : (
      <>A procurement lead said Micro-Tech's clip bid{" "}<mark className={`a2-mark-edit${flash ? " flash" : ""}${stage === "saved" ? " saved" : ""}`}>{store.replacement}</mark> in the latest tender.</>
    );

  const sigs: Sig[] = ins.signals ?? c.signals;
  const keySigs = sigs.filter((s) => s.key);
  const render = (list: Sig[]) => list.map((s) => ({ ...s, text: isClips && s.text === "__CLIPS3__" ? signal3 : s.text }));
  const totalCount = parseInt(ins.signalsText, 10) || sigs.length;
  const clipsTotal = isClips ? 4 - (c.signals.length - sigs.length) : totalCount;

  const notice = !isClips ? undefined : stage === "held" ? (
    <HoldNotice title="Held for review: competitor pricing"
      text="One of the four signals quotes a competitor's price. Competition law does not allow us to share it unless it is publicly available, so remove the highlighted price before this insight can be sent." />
  ) : stage === "applied" ? (
    <HoldNotice title="Price removed, not saved yet" text="You applied the suggested wording to signal 3. Save the edit to clear the hold and unlock sending." />
  ) : undefined;

  const statusTag = ins.held
    ? <span className="a2-tag dark-hold"><Icon d={icons.flag} small />Pricing mention</span>
    : ins.status === "sent" ? <span className="a2-tag dark-cyan">{ins.sentToday ? "Sent today" : "Sent"}</span>
    : ins.status === "new" ? <span className="a2-tag dark-cyan">New</span> : null;

  const metrics: Metric[] = c.metrics.map((m) =>
    m.label === "Urgency" ? { ...m, value: ins.urgency, tone: ins.urgency === "High" ? "high" : ins.urgency === "Medium" ? "medium" : undefined }
    : m.label === "Strength" ? { ...m, value: ins.strength } : m,
  );

  let side: ReactNode;
  if (panel === "edit") side = <EditPanel ins={ins} onClose={() => setPanel("send")} />;
  else if (panel === "public") side = <PublicPanel onClose={() => setPanel("send")} />;
  else if (panel === "resend") side = <ResendPanel ins={ins} onClose={() => setPanel("send")} />;
  else if (ins.status === "sent") side = <SentBox ins={ins} onResend={() => setPanel("resend")} />;
  else if (isClips && (stage === "held" || stage === "applied"))
    side = <LockedSend text={stage === "held" ? "Locked until the highlighted price is removed or a public source is added. Hover the highlight to fix it." : "Locked until you save the edit that removes the price."} />;
  else
    side = (
      <SendPanel key={ins.id} ins={ins} onSend={send} sending={sending} autoFocus={autoSend}
        unlocked={isClips ? <p className="a2-unlocked"><Icon d={icons.check} small />Hold cleared. You can send this insight now.</p> : undefined} />
    );

  const toastNode = toast ? (
    <div className="a2-toast" role="status">
      <span className="a2-toast-ic"><Icon d={icons.check} small /></span>
      <span><b>Insight sent to {ins.recipients.length} {ins.recipients.length === 1 ? "person" : "people"}.</b> They get it by email with a link to this card.</span>
      <button type="button" className="a2-link" onClick={() => { store.undoSend(ins.id); setToast(0); }} data-testid="button-undo">Undo</button>
    </div>
  ) : undefined;
  const tags = <>
    <span className="a2-tag dark">{ins.category}</span>
    <span className="a2-tag dark">{ins.competitor}</span>
    <span className="a2-tag dark">{ins.markets}</span>
    {statusTag}
  </>;

    const keyList = (
      <div className={`a2-signals-list${hover ? " has-pop" : ""}`} style={{ marginTop: 10 }}>
        {render(keySigs).map((s) => (
          <div key={s.n} className="a2-signal-row">
            <span className="a2-sig-num">{s.n}</span>
            <span className="a2-sig-src">{s.source}</span>
            <span className="a2-sig-text">{s.text}</span>
            <span className="a2-sig-right">{!isClips && <span className="a2-tag market">{s.market}</span>}<span>{s.meta}</span></span>
          </div>
        ))}
      </div>
    );
    const tabbed = (
      <>
        <div className="ci-pane-tabs" role="tablist" aria-label="Insight sections">
          <button type="button" role="tab" aria-selected={tab === "overview"} className={tab === "overview" ? "on" : ""} onClick={() => setTab("overview")} data-testid="tab-overview">Overview</button>
          <button type="button" role="tab" aria-selected={tab === "signals"} className={tab === "signals" ? "on" : ""} onClick={() => setTab("signals")} data-testid="tab-signals">
            Signals <em>{clipsTotal}</em>
          </button>
        </div>
        <div className="ci-drawer-scroll">
          <div className="ci-pane-body">
            {tab === "overview" ? (
              <>
                <div className="a2-sec-head"><span>What this means</span></div>
                <p className="ci-means">{ins.summary}</p>
                <div style={{ marginTop: 20 }}>
                  <PictureSection meta={c.pictureMeta}
                    chart={<ConvergenceChart lanes={c.lanes} start={c.start} end={c.end} ticks={c.ticks} nodeLabel={ins.strength} month={c.month} />}
                    whyLabel={c.whyLabel} why={c.why} />
                </div>
              </>
            ) : allSigs ? (
              <AllSignals sigs={render(sigs) as Sig[]} total={clipsTotal} onBack={() => setAllSigs(false)} />
            ) : (
              <>
                <div className="a2-sec-head">
                  <span>Key signals</span>
                  <span className="a2-sec-meta">
                    {keySigs.length} of {clipsTotal} shown{isClips ? " · 1 with a price mention" : ""} · <button type="button" onClick={() => setAllSigs(true)} data-testid="button-view-all">View all</button>
                  </span>
                </div>
                {keyList}
              </>
            )}
          </div>
        </div>
      </>
    );

  if (pane) {
    const openPanel = (p: Panel) => { setPanel(p); setPopOpen(true); };
    return (
      <div className="ci-xfade ci-pane-card" key={ins.id}>
        <div className="ci-pane-head-wrap" ref={popRef}>
          <Head
            pos={`Insight ${idx + 1} of ${order.length}`} noNav={order.length < 2}
            onPrev={() => go(-1)} onNext={() => go(1)} onClose={pane.onClose}
            unsaved={isClips && stage === "applied"} onSave={store.saveEdit}
            actions={<>
              <button type="button" className={`ci-head-btn${popOpen && panel === "edit" ? " on" : ""}`} onClick={() => (popOpen && panel === "edit" ? setPopOpen(false) : openPanel("edit"))} data-testid="button-edit-card">
                <Icon d={icons.pencil} small />Edit
              </button>
              <button type="button" className={`ci-head-btn${popOpen && panel !== "edit" ? " on" : ""}`}
                onClick={() => (popOpen && panel !== "edit" ? setPopOpen(false) : openPanel(ins.status === "sent" && panel === "resend" ? "resend" : "send"))} data-testid="button-open-send">
                <Icon d={icons.send} small />{ins.status === "sent" ? "Sent" : "Send this insight"}
              </button>
            </>}
            toast={toastNode} tags={tags} title={ins.cardTitle} meta={c.meta} metrics={metrics}
            notice={notice && stage === "held" && tab !== "signals" ? (
              <div className="ci-notice-wrap">{notice}<button type="button" className="ci-head-btn ci-notice-go" onClick={() => setTab("signals")} data-testid="button-show-price">Bring me to pricing mention</button></div>
            ) : notice}
          />
          {popOpen && (
            <div className="ci-send-pop" role="dialog" aria-label={panel === "edit" ? "Edit insight card" : "Send this insight"}>
              {side}
            </div>
          )}
        </div>
        {tabbed}
      </div>
    );
  }

  return (
    <div className="ci-xfade" key={ins.id} style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div className="ci-pane-head-wrap" ref={popRef}>
      <Head
        pos={`Insight ${idx + 1} of ${order.length}`} noNav={order.length < 2}
        onClose={close} onPrev={() => go(-1)} onNext={() => go(1)}
        unsaved={isClips && stage === "applied"} onSave={store.saveEdit}
        actions={isRsm ? (
          <button type="button" className={`ci-head-btn${popOpen ? " on" : ""}`} onClick={() => setPopOpen((o) => !o)} data-testid="button-open-send">
            <Icon d={icons.send} small />Send this insight
          </button>
        ) : undefined}
        toast={isRsm && rsmSent ? (
          <div className="a2-toast" role="status">
            <span className="a2-toast-ic"><Icon d={icons.check} small /></span>
            <span><b>Insight sent to {rsmSent} {rsmSent === 1 ? "person" : "people"}.</b> They get it by email with a link to this card.</span>
          </div>
        ) : toast ? (
          <div className="a2-toast" role="status">
            <span className="a2-toast-ic"><Icon d={icons.check} small /></span>
            <span><b>Insight sent to {ins.recipients.length} {ins.recipients.length === 1 ? "person" : "people"}.</b> They get it by email with a link to this card.</span>
            <button type="button" className="a2-link" onClick={() => { store.undoSend(ins.id); setToast(0); }} data-testid="button-undo">Undo</button>
          </div>
        ) : undefined}
        tags={<>
          <span className="a2-tag dark">{ins.category}</span>
          <span className="a2-tag dark">{ins.competitor}</span>
          <span className="a2-tag dark">{ins.markets}</span>
          {statusTag}
        </>}
        title={ins.cardTitle}
        meta={c.meta}
        notice={notice}
        metrics={metrics}
      />
      {isRsm && popOpen && (
        <div className="ci-send-pop ci-rsm-send" role="dialog" aria-label="Send this insight">
          <SendPanel ins={ins} onSend={rsmSend} sending={sending} autoFocus
            suggested={["Sales rep, Milan", "Sales rep, Rome", "Key account manager, Lombardy"]} />
        </div>
      )}
      </div>
      {isRsm ? tabbed : (
      <div className="ci-drawer-scroll">
        <div className="a2-drawer-body">
          <div>
            <PictureSection meta={c.pictureMeta}
              chart={<ConvergenceChart lanes={c.lanes} start={c.start} end={c.end} ticks={c.ticks} nodeLabel={ins.strength} month={c.month} />}
              whyLabel={c.whyLabel} why={c.why} />
            {allSigs ? (
              <AllSignals sigs={render(sigs) as Sig[]} total={clipsTotal} onBack={() => setAllSigs(false)} />
            ) : (
              <>
                <div className="a2-sec-head" style={{ marginTop: 22 }}>
                  <span>Key signals</span>
                  <span className="a2-sec-meta">
                    {keySigs.length} of {clipsTotal}{isClips ? " · 1 with a price mention" : ""} · <button type="button" onClick={() => setAllSigs(true)} data-testid="button-view-all">View all</button>
                  </span>
                </div>
                <div className={`a2-signals-list${hover ? " has-pop" : ""}`} style={{ marginTop: 10 }}>
                  {render(keySigs).map((s) => (
                    <div key={s.n} className="a2-signal-row">
                      <span className="a2-sig-num">{s.n}</span>
                      <span className="a2-sig-src">{s.source}</span>
                      <span className="a2-sig-text">{s.text}</span>
                      <span className="a2-sig-right">{!isClips && <span className={`a2-tag market`}>{s.market}</span>}<span>{s.meta}</span></span>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
          {!isRsm && <div className="a2-side">
            {panel !== "edit" && (
              <button type="button" className="a2-btn outline wide" onClick={() => setPanel("edit")} data-testid="button-edit-card">
                <Icon d={icons.pencil} small />Edit insight card
              </button>
            )}
            {side}
          </div>}
        </div>
      </div>
      )}
    </div>
  );
}

/* Regional sales manager card: the drawer's left edge can be dragged to widen or narrow it; dragging it almost to the right edge closes it.
   The width is kept outside the component so it survives moving between insights. */
const DRAWER_DEFAULT = 1060;
const DRAWER_MIN = 520;
const DRAWER_CLOSE = 300;
let savedDrawerW = DRAWER_DEFAULT;

function useDrawerResize(onClose: () => void) {
  const [w, setW] = useState(savedDrawerW);
  const [drag, setDrag] = useState<null | { closing: boolean }>(null);
  const frame = () => {
    const vw = window.innerWidth;
    const right = Math.max(0, (vw - 1440) / 2);
    return { right, max: Math.min(vw, 1440) - 200 };
  };
  const set = (n: number) => { const c = Math.max(DRAWER_MIN, Math.min(n, frame().max)); savedDrawerW = c; setW(c); };
  const handle = (
    <div className={`ci-curtain ci-drawer-curtain${drag ? " dragging" : ""}${drag?.closing ? " closing" : ""}`}
      role="separator" aria-orientation="vertical" aria-label="Resize the insight card" aria-valuenow={Math.round(w)} tabIndex={0}
      title="Drag to resize the card. Double-click to reset."
      onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); setDrag({ closing: false }); }}
      onPointerMove={(e) => {
        if (!drag) return;
        const { right } = frame();
        const width = window.innerWidth - right - e.clientX;
        const closing = width < DRAWER_CLOSE;
        if (closing !== drag.closing) setDrag({ closing });
        set(width);
      }}
      onPointerUp={() => { if (drag?.closing) onClose(); setDrag(null); }}
      onPointerCancel={() => setDrag(null)}
      onDoubleClick={() => set(DRAWER_DEFAULT)}
      onKeyDown={(e) => {
        const step = e.shiftKey ? 80 : 24;
        if (e.key === "ArrowLeft") { e.preventDefault(); set(w + step); }
        if (e.key === "ArrowRight") { e.preventDefault(); set(w - step); }
      }}
      data-testid="handle-curtain">
      <span className="grip" aria-hidden="true"><i /><i /><i /></span>
      {drag?.closing && <span className="ci-curtain-hint left">Release to close</span>}
    </div>
  );
  return { width: w, handle, dragging: !!drag };
}

export function InsightCardPage({ id }: { id: string }) {
  const store = useStore();
  const [, nav] = useLocation();
  const search = useSearch();
  const ins = store.insights.find((i) => i.id === id);
  const [pending, setPending] = useState<(() => void) | null>(null);
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  const guard = (fn: () => void) => {
    if (store.hold === "applied") setPending(() => fn);
    else fn();
  };

  const closeDrawer = () => guard(() => nav(rsmHome(store.role, search)));
  const resize = useDrawerResize(closeDrawer);

  if (!ins) return <Redirect to="/insights" />;
  if (store.role !== "rsm") return <AppShell><LeadWorkspace selectedId={id} /></AppShell>;
  return (
    <>
      <div className="ci-blur" aria-hidden="true">
        <AppShell>
          {store.role !== "rsm" ? <LibraryContent selectedId={id} /> : <DashboardContent selectedId={id} />}
        </AppShell>
      </div>
      <div className={`ci-layer${resize.dragging ? " resizing" : ""}`}>
        <div className="ci-scrim" onClick={closeDrawer} />
        <aside className="ci-drawer ci-rsm-drawer" aria-label="Insight card" role="dialog" style={{ width: resize.width }}>
          {resize.handle}
          <CardBody key={id} ins={ins} autoSend={new URLSearchParams(search).get("send") === "1"} guard={guard} />
        </aside>
      </div>
      {pending && (
        <Modal>
          <div className="a2-modal" role="dialog" aria-modal="true" aria-labelledby="ci-unsaved">
            <h3 id="ci-unsaved">Save your edit before closing?</h3>
            <p>You removed the competitor price from this insight. If you close without saving, the price comes back and the insight stays on hold.</p>
            <div className="a2-modal-quote"><b>Signal 3</b> · "{OLD}" replaced with "{store.replacement}"</div>
            <div className="a2-modal-acts">
              <button type="button" className="a2-btn sm primary" onClick={() => { store.saveEdit(); const f = pending; setPending(null); f(); }} data-testid="button-save-close">Save and close</button>
              <button type="button" className="a2-btn sm outline" onClick={() => { store.discardEdit(); const f = pending; setPending(null); f(); }} data-testid="button-discard">Discard edit</button>
              <span className="a2-flex" />
              <button type="button" className="a2-link plain" onClick={() => setPending(null)} data-testid="button-keep-editing">Keep editing</button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
