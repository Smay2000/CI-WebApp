import { useEffect, useRef, useState } from "react";
import { Icon, icons } from "./Shell";
import {
  BACKORDER_METRICS, ConvergenceChart, DRAFT, DrawerHead, DrawerStage, EditCardButton, HistoryList, KeySignals,
  PictureSection, SendPanel, type Lane, type SignalRow,
} from "./Drawer";
import { BACKORDER_CHART_LANES, BACKORDER_SIGNALS } from "./data";

const SENT_LANES: Lane[] = [
  { label: "Italy", sub: "6 field reports", kind: "field", days: [2.0, 2.4, 3.3, 4.6, 5.8, 7.0] },
  { label: "Spain", sub: "3 field reports", kind: "field", days: [4.0, 4.5, 6.2] },
  { label: "Online", sub: "5 sources", kind: "online", days: [5.0, 5.4, 6.0, 6.8, 7.0] },
];

const SENT_SIGNALS: SignalRow[] = [
  { n: 1, source: "Field rep, Italy", text: "A hospital buyer said Olympus can't deliver snares until January.", meta: "Field · 2 Dec" },
  { n: 2, source: "Field rep, Spain", text: "Two accounts asked us for alternative biopsy forceps this week.", meta: "Field · 4 Dec" },
  { n: 3, source: "Olympus customer notice", text: "Biopsy forceps and snares are listed as delayed in EMEA.", meta: "Online · 5 Dec" },
];

const RECIPIENTS = ["Marketing manager, Italy", "Marketing manager, Spain", "Marketing manager, France"];

function Toast({ onUndo }: { onUndo: () => void }) {
  return (
    <div className="a2-toast" role="status">
      <span className="a2-toast-ic"><Icon d={icons.check} small /></span>
      <span><b>Insight sent to 3 people.</b> They get it by email with a link to this card.</span>
      <button type="button" className="a2-link" onClick={onUndo}>Undo</button>
    </div>
  );
}

function SentBox() {
  return (
    <section className="a2-panel sent" aria-label="Sent">
      <h3><span className="a2-sent-ic"><Icon d={icons.check} small /></span>Sent to 3 people</h3>
      <p className="a2-sent-meta">Today, 09:12 · by email, from CI Lead</p>
      <div className="a2-chips">{RECIPIENTS.map((r) => <span key={r} className="a2-chip plain">{r}</span>)}</div>
      <p className="a2-sent-msg">{DRAFT}</p>
      <button type="button" className="a2-btn outline wide" style={{ marginTop: 12 }}>Send to someone else</button>
    </section>
  );
}

/* Screens 05 and 08: the Olympus backorder card, before and after sending. */
export function BackorderCard({ initialSent = false }: { initialSent?: boolean }) {
  const [sent, setSent] = useState(initialSent);
  const [toast, setToast] = useState(initialSent);
  const [sending, setSending] = useState(false);
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach((t) => window.clearTimeout(t)), []);

  const send = () => {
    setSending(true);
    timers.current.push(
      window.setTimeout(() => {
        setSending(false);
        setSent(true);
        setToast(true);
        timers.current.push(window.setTimeout(() => setToast(false), 6000));
      }, 600),
    );
  };
  const undo = () => {
    setSent(false);
    setToast(false);
  };

  return (
    <DrawerStage selectedId="olympus-backorder">
      <DrawerHead
        position="Insight 1 of 6"
        toast={toast ? <Toast onUndo={undo} /> : undefined}
        tags={
          <>
            <span className="a2-tag dark">Supply &amp; availability</span>
            <span className="a2-tag dark">Olympus</span>
            <span className="a2-tag dark">IT, ES, FR</span>
            <span className="a2-tag dark-cyan">{sent ? "Sent today" : "New"}</span>
          </>
        }
        title="Olympus can't supply biopsy forceps and snares in Italy, Spain and France"
        meta="First seen 2 Dec · last updated today, 07:40 · 14 signals from field teams and online research"
        metrics={BACKORDER_METRICS(sent ? "Italy and Spain from the field, France online" : "Italy and Spain from the field, France from online sources")}
      />
      <div className="a2-drawer-body">
        <div>
          <PictureSection
            meta="14 signals, 2 to 7 Dec"
            chart={<ConvergenceChart lanes={sent ? SENT_LANES : BACKORDER_CHART_LANES} start={2} end={7} ticks={[2, 3, 4, 5, 6, 7]} nodeLabel="Strong" />}
            whyLabel="Why it is strong:"
            why={[[true, "3 markets"], [true, "Field and online agree"], [true, "No conflicting signal"]]}
          />
          {sent ? (
            <>
              <KeySignals meta={<>3 of 14 · <button type="button">View all</button></>} rows={SENT_SIGNALS} />
              <HistoryList
                items={[
                  ["Today 09:12", "Sent to 3 marketing managers by CI Lead"],
                  ["Today 07:40", "AI linked a 14th signal"],
                  ["5 Dec", "AI raised strength to Strong"],
                  ["2 Dec", "Insight created from a field signal"],
                ]}
              />
            </>
          ) : (
            <KeySignals meta={<>6 of 14 · <button type="button">View all</button></>} rows={BACKORDER_SIGNALS} />
          )}
        </div>
        <div className="a2-side">
          <EditCardButton />
          {sent ? <SentBox /> : <SendPanel onSend={send} sending={sending} />}
        </div>
      </div>
    </DrawerStage>
  );
}
