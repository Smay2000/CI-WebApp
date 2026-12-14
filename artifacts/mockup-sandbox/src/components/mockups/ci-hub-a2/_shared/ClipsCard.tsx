import { useState } from "react";
import { Icon, icons } from "./Shell";
import {
  CLIPS_HISTORY, CLIPS_LANES, CLIPS_METRICS, CLIPS_SIGNALS_START, ClipsTags, ConvergenceChart, DrawerHead, DrawerStage,
  EditCardButton, HistoryList, HoldNotice, KeySignals, LockedSend, PictureSection,
} from "./Drawer";

type Stage = "held" | "applied" | "saved";

const OLD = "came in at about [PRICE] per unit";
const NEW = "submitted an offer for clips";

function SuggestionBox({ onApply }: { onApply: () => void }) {
  return (
    <div className="a2-suggest-pop" role="dialog" aria-label="Suggested wording">
      <p className="a2-suggest-title"><Icon d={icons.flag} small />Competitor price, not public</p>
      <p className="a2-suggest-label">SUGGESTED WORDING</p>
      <p className="a2-suggest-text">… Micro-Tech <mark className="a2-mark-new">{NEW}</mark> in the latest tender.</p>
      <div className="a2-suggest-acts">
        <button type="button" className="a2-btn sm primary" onClick={onApply}>Apply</button>
        <button type="button" className="a2-btn sm outline">Edit</button>
        <button type="button" className="a2-link plain">It is public</button>
      </div>
    </div>
  );
}

function UnsavedDialog({ onSave, onDiscard, onKeep }: { onSave: () => void; onDiscard: () => void; onKeep: () => void }) {
  return (
    <div className="a2-modal-layer">
      <div className="a2-modal" role="dialog" aria-modal="true" aria-labelledby="a2-unsaved-title">
        <h3 id="a2-unsaved-title">Save your edit before closing?</h3>
        <p>You removed the competitor price from this insight. If you close without saving, the price comes back and the insight stays on hold.</p>
        <div className="a2-modal-quote">
          <b>Signal 3</b> · "{OLD}" replaced with "{NEW}"
        </div>
        <div className="a2-modal-acts">
          <button type="button" className="a2-btn sm primary" onClick={onSave}>Save and close</button>
          <button type="button" className="a2-btn sm outline" onClick={onDiscard}>Discard edit</button>
          <span className="a2-flex" />
          <button type="button" className="a2-link plain" onClick={onKeep}>Keep editing</button>
        </div>
      </div>
    </div>
  );
}

/* Screens 06 and 07: the Micro-Tech clips card held for a pricing review. */
export function ClipsCard({ initialStage = "held", initialDialog = false, initialHover = true }: { initialStage?: Stage; initialDialog?: boolean; initialHover?: boolean }) {
  const [stage, setStage] = useState<Stage>(initialStage);
  const [dialog, setDialog] = useState(initialDialog);
  const [hover, setHover] = useState(initialHover);
  const [flash, setFlash] = useState(false);

  const apply = () => {
    setStage("applied");
    setHover(false);
    setFlash(true);
    window.setTimeout(() => setFlash(false), 700);
  };

  const signal3 =
    stage === "held" ? (
      <span className="a2-hl-wrap" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
        A procurement lead said Micro-Tech's clip bid <mark className="a2-mark-price">{OLD}</mark> in the latest tender.
        {hover && <SuggestionBox onApply={apply} />}
      </span>
    ) : (
      <>
        A procurement lead said Micro-Tech's clip bid{" "}
        <mark className={`a2-mark-edit${flash ? " flash" : ""}${stage === "saved" ? " saved" : ""}`}>{NEW}</mark> in the latest tender.
      </>
    );

  const notice =
    stage === "held" ? (
      <HoldNotice
        title="Held for review: competitor pricing"
        text="One of the four signals quotes a competitor's price. Competition law does not allow us to share it unless it is publicly available, so remove the highlighted price before this insight can be sent."
      />
    ) : stage === "applied" ? (
      <HoldNotice title="Price removed, not saved yet" text="You applied the suggested wording to signal 3. Save the edit to clear the hold and unlock sending." />
    ) : undefined;

  return (
    <DrawerStage
      selectedId="microtech-clips"
      overlay={
        dialog ? (
          <UnsavedDialog
            onSave={() => { setStage("saved"); setDialog(false); }}
            onDiscard={() => { setStage("held"); setDialog(false); setHover(false); }}
            onKeep={() => setDialog(false)}
          />
        ) : undefined
      }
    >
      <DrawerHead
        position="Insight 4 of 6"
        badge={stage === "applied" ? "1 unsaved edit" : undefined}
        saveButton={stage === "applied"}
        tags={<ClipsTags />}
        title="Micro-Tech is pushing a low-cost clip range in UK tenders"
        meta="First seen 9 Dec · last updated today, 06:00 · 4 signals from field teams and online research"
        notice={notice}
        metrics={CLIPS_METRICS}
      />
      <div className="a2-drawer-body">
        <div>
          <PictureSection
            meta="4 signals, 9 to 11 Dec"
            chart={<ConvergenceChart lanes={CLIPS_LANES} start={8} end={12} ticks={[8, 9, 10, 11, 12]} nodeLabel="Moderate" />}
            whyLabel="Why it is moderate:"
            why={[[false, "One market only"], [true, "Field and online agree"], [true, "No conflicting signal"]]}
          />
          <KeySignals
            meta="3 of 4 · 1 with a price mention"
            rows={[...CLIPS_SIGNALS_START, { n: 3, source: "Field rep, UK South", text: signal3, meta: "Field · 11 Dec" }]}
          />
        </div>
        <div className="a2-side">
          <EditCardButton />
          {stage === "saved" ? (
            <section className="a2-panel tint" aria-label="Send this insight">
              <h3>Send this insight</h3>
              <p className="a2-unlocked"><Icon d={icons.check} small />Hold cleared. You can send this insight now.</p>
              <button type="button" className="a2-btn primary wide" style={{ marginTop: 12 }}><Icon d={icons.send} small />Send this insight now</button>
            </section>
          ) : (
            <LockedSend
              text={
                stage === "held"
                  ? "Locked until the highlighted price is removed or a public source is added. Hover the highlight to fix it."
                  : "Locked until you save the edit that removes the price."
              }
            />
          )}
          <HistoryList items={CLIPS_HISTORY} boxed />
        </div>
      </div>
    </DrawerStage>
  );
}
