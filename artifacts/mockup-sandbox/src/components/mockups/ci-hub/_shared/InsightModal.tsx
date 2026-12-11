import React, { useState, useEffect } from "react";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Send,
  Lock,
  Check,
  Smartphone,
  Globe,
  ShieldAlert,
  Plus,
  CheckCircle2,
  Clock,
  FileEdit,
} from "lucide-react";
import type { InsightItem, StrengthLevel, UrgencyLevel } from "./data";

interface InsightModalProps {
  insight: InsightItem;
  currentIndex: number;
  totalCount: number;
  onClose: () => void;
  onPrev: () => void;
  onNext: () => void;
  onUpdateInsight: (updated: InsightItem) => void;
  onNotify: (message: string) => void;
}

export function UrgencyIndicator({ urgency }: { urgency: UrgencyLevel }) {
  const styles: Record<UrgencyLevel, { dot: string; text: string }> = {
    High: { dot: "bg-red-600", text: "text-red-700 font-medium" },
    Medium: { dot: "bg-amber-500", text: "text-amber-700 font-medium" },
    Low: { dot: "bg-slate-400", text: "text-slate-600 font-medium" },
  };
  const s = styles[urgency];
  return (
    <span className={`inline-flex items-center gap-1.5 text-[13px] ${s.text}`}>
      <span className={`h-2 w-2 rounded-full ${s.dot}`} />
      {urgency}
    </span>
  );
}

export function StrengthBars({ strength }: { strength: StrengthLevel }) {
  const activeCount = strength === "Strong" ? 3 : strength === "Moderate" ? 2 : 1;
  return (
    <span className="inline-flex items-center gap-2 text-[13px] text-slate-700 font-medium">
      <span className="inline-flex items-end gap-[2px] h-3" aria-hidden="true">
        {[1, 2, 3].map((bar) => (
          <span
            key={bar}
            className={`w-[3px] rounded-[1px] ${
              bar <= activeCount ? "bg-[#0F294A]" : "bg-slate-200"
            }`}
            style={{ height: `${bar * 3.5 + 2}px` }}
          />
        ))}
      </span>
      {strength}
    </span>
  );
}

function renderHighlightedText(text: string, fragment?: string) {
  if (!fragment || !text.includes(fragment)) {
    return <span>{text}</span>;
  }
  const idx = text.indexOf(fragment);
  const before = text.slice(0, idx);
  const after = text.slice(idx + fragment.length);
  return (
    <span>
      {before}
      <mark className="rounded bg-amber-100/90 px-1 py-0.5 text-amber-950 font-medium">
        {fragment}
      </mark>
      {after}
    </span>
  );
}

function renderStrikethroughDiff(text: string, fragment: string) {
  if (!fragment || !text.includes(fragment)) {
    return <span>{text}</span>;
  }
  const idx = text.indexOf(fragment);
  const before = text.slice(0, idx);
  const after = text.slice(idx + fragment.length);
  return (
    <span>
      {before}
      <span className="line-through decoration-red-500/80 text-red-700 bg-red-50 px-1 rounded">
        {fragment}
      </span>
      {after}
    </span>
  );
}

export function InsightModal({
  insight,
  currentIndex,
  totalCount,
  onClose,
  onPrev,
  onNext,
  onUpdateInsight,
  onNotify,
}: InsightModalProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftTitle, setDraftTitle] = useState(insight.title);
  const [draftSoWhat, setDraftSoWhat] = useState(insight.soWhat);

  // Send rail state
  const [recipients, setRecipients] = useState<string[]>(insight.suggestedRecipients);
  const [recipientInput, setRecipientInput] = useState("");
  const [message, setMessage] = useState("");
  const [sentNow, setSentNow] = useState(false);

  // Compliance hold state
  const [proposedWording, setProposedWording] = useState(
    insight.complianceHold?.suggestedWording ?? ""
  );
  const [isPublicPrice, setIsPublicPrice] = useState(false);
  const [publicSourceInput, setPublicSourceInput] = useState("");

  useEffect(() => {
    setIsEditing(false);
    setDraftTitle(insight.title);
    setDraftSoWhat(insight.soWhat);
    setRecipients(insight.suggestedRecipients);
    setRecipientInput("");
    setMessage("");
    setSentNow(false);
    setProposedWording(insight.complianceHold?.suggestedWording ?? "");
    setIsPublicPrice(false);
    setPublicSourceInput("");
  }, [insight.id]);

  const isHeld = Boolean(insight.complianceHold && !insight.complianceHold.resolved);

  const handleSaveCardEdits = () => {
    onUpdateInsight({
      ...insight,
      title: draftTitle.trim() || insight.title,
      soWhat: draftSoWhat.trim() || insight.soWhat,
      history: [
        {
          id: `h-edit-${Date.now()}`,
          timestamp: "Just now",
          description: "Insight summary updated by CI Lead",
        },
        ...insight.history,
      ],
    });
    setIsEditing(false);
    onNotify("Insight changes saved");
  };

  const handleApplyComplianceEdit = () => {
    if (!insight.complianceHold) return;
    const updatedSignals = insight.signals.map((sig) =>
      sig.flaggedPricing
        ? {
            ...sig,
            text: proposedWording.trim() || insight.complianceHold!.suggestedWording,
            highlightedFragment: undefined,
            flaggedPricing: false,
          }
        : sig
    );
    onUpdateInsight({
      ...insight,
      signals: updatedSignals,
      complianceHold: {
        ...insight.complianceHold,
        resolved: true,
      },
      history: [
        {
          id: `h-comp-${Date.now()}`,
          timestamp: "Just now",
          description: "Pricing reference removed · compliance hold cleared",
        },
        ...insight.history,
      ],
    });
    onNotify("Compliance edit applied — insight unlocked for sending");
  };

  const handleConfirmPublicSource = () => {
    if (!insight.complianceHold || !publicSourceInput.trim()) return;
    onUpdateInsight({
      ...insight,
      complianceHold: {
        ...insight.complianceHold,
        resolved: true,
        publicSourceUrl: publicSourceInput.trim(),
      },
      history: [
        {
          id: `h-pub-${Date.now()}`,
          timestamp: "Just now",
          description: `Public pricing source verified (${publicSourceInput.trim()})`,
        },
        ...insight.history,
      ],
    });
    onNotify("Public source recorded — insight unlocked for sending");
  };

  const handleAddRecipient = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && recipientInput.trim()) {
      e.preventDefault();
      if (!recipients.includes(recipientInput.trim())) {
        setRecipients([...recipients, recipientInput.trim()]);
      }
      setRecipientInput("");
    }
  };

  const handleDraftMessage = () => {
    setMessage(
      `Hi team — sharing a ${insight.urgency.toLowerCase()}-urgency competitive update on ${insight.competitor} (${insight.marketLabel}).\n\n${insight.soWhat}\n\nLet me know if you need stock checks or field talking points.`
    );
  };

  const handleSendInsight = () => {
    setSentNow(true);
    onUpdateInsight({
      ...insight,
      status: "sent",
      history: [
        {
          id: `h-send-${Date.now()}`,
          timestamp: "Just now",
          description: `Sent to ${recipients.length} recipient${recipients.length === 1 ? "" : "s"}`,
        },
        ...insight.history,
      ],
    });
    onNotify(`Insight sent to ${recipients.length} recipient${recipients.length === 1 ? "" : "s"}`);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/35 backdrop-blur-[2px] p-5"
      onClick={onClose}
    >
      <div
        className="relative flex w-full max-w-[1060px] max-h-[780px] flex-col overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-[0_20px_60px_-15px_rgba(15,23,42,0.18)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top utility bar */}
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-slate-200/80 px-5">
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center rounded-md border border-slate-200 bg-white">
              <button
                onClick={onPrev}
                disabled={currentIndex <= 0}
                className="flex h-7 w-7 items-center justify-center text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-35"
                title="Previous insight"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <div className="h-4 w-px bg-slate-200" />
              <button
                onClick={onNext}
                disabled={currentIndex >= totalCount - 1}
                className="flex h-7 w-7 items-center justify-center text-slate-600 transition-colors hover:bg-slate-50 disabled:opacity-35"
                title="Next insight"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <span className="ml-1.5 text-[12px] text-slate-500 tabular-nums">
              {currentIndex + 1} of {totalCount}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {!isEditing ? (
              <button
                onClick={() => setIsEditing(true)}
                className="inline-flex h-7 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 text-[12px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                <Pencil className="h-3.5 w-3.5 text-slate-500" />
                Edit card
              </button>
            ) : (
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    setDraftTitle(insight.title);
                    setDraftSoWhat(insight.soWhat);
                    setIsEditing(false);
                  }}
                  className="inline-flex h-7 items-center rounded-md border border-slate-200 bg-white px-2.5 text-[12px] font-medium text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleSaveCardEdits}
                  className="inline-flex h-7 items-center gap-1 rounded-md bg-[#0F294A] px-2.5 text-[12px] font-medium text-white hover:bg-[#0A1D36]"
                >
                  <Check className="h-3.5 w-3.5" />
                  Save edits
                </button>
              </div>
            )}
            <button
              onClick={onClose}
              className="flex h-7 w-7 items-center justify-center rounded-md text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800"
              title="Close (Esc)"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body: 2-column split */}
        <div className="grid min-h-0 flex-1 grid-cols-12 overflow-hidden">
          {/* Left main column */}
          <div className="ci-hub-scroll col-span-7 overflow-y-auto px-7 py-6">
            {/* Inline metadata */}
            <div className="flex flex-wrap items-center gap-1.5 text-[12px]">
              <span className="rounded bg-slate-100 px-2 py-0.5 font-medium text-slate-700">
                {insight.category}
              </span>
              <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-600">
                {insight.franchise}
              </span>
              <span className="rounded bg-slate-100 px-2 py-0.5 text-slate-600">
                {insight.marketLabel}
              </span>
              {insight.status === "new" && !isHeld && (
                <span className="rounded bg-[#0F294A]/8 px-2 py-0.5 font-medium text-[#0F294A]">
                  New
                </span>
              )}
              {insight.status === "sent" && (
                <span className="inline-flex items-center gap-1 rounded bg-emerald-50 px-2 py-0.5 font-medium text-emerald-700">
                  <Check className="h-3 w-3" />
                  Sent
                </span>
              )}
              {isHeld && (
                <span className="inline-flex items-center gap-1 rounded border border-amber-200/80 bg-amber-50 px-2 py-0.5 font-medium text-amber-800">
                  <ShieldAlert className="h-3 w-3" />
                  Pricing mention
                </span>
              )}
            </div>

            {/* Headline */}
            <div className="mt-3">
              {isEditing ? (
                <textarea
                  value={draftTitle}
                  onChange={(e) => setDraftTitle(e.target.value)}
                  rows={2}
                  className="w-full rounded-md border border-[#0F294A]/40 bg-white px-3 py-2 text-[19px] font-semibold leading-snug tracking-[-0.02em] text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#0F294A]/15"
                />
              ) : (
                <h2 className="text-[20px] font-semibold leading-[1.3] tracking-[-0.02em] text-slate-950">
                  {insight.title}
                </h2>
              )}
              <p className="mt-1.5 text-[12.5px] text-slate-500 tabular-nums">
                First seen {insight.firstSeen} · Updated {insight.lastUpdated} ·{" "}
                {insight.signalSummary}
              </p>
            </div>

            {/* Compliance Hold Notice (2a) */}
            {isHeld && insight.complianceHold && (
              <div className="mt-5 rounded-lg border border-amber-200 bg-amber-50/70 px-4 py-3.5">
                <div className="flex items-start gap-2.5">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                  <div>
                    <div className="text-[13px] font-semibold text-amber-950">
                      {insight.complianceHold.reason}
                    </div>
                    <p className="mt-0.5 text-[12.5px] leading-relaxed text-amber-900/85">
                      {insight.complianceHold.explanation}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Synthesised Takeaway — clean, quiet intelligence without purple AI clichés */}
            <div className="mt-5 rounded-lg border border-slate-200/80 border-l-[3px] border-l-[#0F294A] bg-[#F8FAFC] px-4 py-3.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-[#0F294A]/80">
                  Key takeaway
                </span>
                <span className="text-[11.5px] text-slate-500">
                  Synthesised from {insight.signals.length} signal
                  {insight.signals.length === 1 ? "" : "s"}
                </span>
              </div>
              {isEditing ? (
                <textarea
                  value={draftSoWhat}
                  onChange={(e) => setDraftSoWhat(e.target.value)}
                  rows={3}
                  className="mt-2 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-[13.5px] leading-relaxed text-slate-800 focus:border-[#0F294A] focus:outline-none"
                />
              ) : (
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-slate-800">
                  {insight.soWhat}
                </p>
              )}
            </div>

            {/* 3-Column Assessment Strip — clean hairline grid */}
            <div className="mt-5 grid grid-cols-3 divide-x divide-slate-200/80 rounded-lg border border-slate-200/80 bg-white">
              <div className="px-3.5 py-3">
                <div className="text-[11px] font-medium uppercase tracking-[0.05em] text-slate-400">
                  Urgency
                </div>
                <div className="mt-1">
                  <UrgencyIndicator urgency={insight.urgency} />
                </div>
                <p className="mt-1 text-[12px] leading-snug text-slate-500">
                  {insight.urgencyNote}
                </p>
              </div>
              <div className="px-3.5 py-3">
                <div className="text-[11px] font-medium uppercase tracking-[0.05em] text-slate-400">
                  Strength
                </div>
                <div className="mt-1">
                  <StrengthBars strength={insight.strength} />
                </div>
                <p className="mt-1 text-[12px] leading-snug text-slate-500">
                  {insight.strengthNote}
                </p>
              </div>
              <div className="px-3.5 py-3">
                <div className="text-[11px] font-medium uppercase tracking-[0.05em] text-slate-400">
                  Spread
                </div>
                <div className="mt-1 text-[13px] font-medium text-slate-800">
                  {insight.spreadLabel}
                </div>
                <p className="mt-1 text-[12px] leading-snug text-slate-500">
                  {insight.spreadNote}
                </p>
              </div>
            </div>

            {/* Signals List */}
            <div className="mt-6">
              <div className="flex items-center justify-between pb-2.5">
                <h3 className="text-[12.5px] font-semibold text-slate-900">
                  Underlying signals ({insight.signals.length})
                </h3>
                <span className="text-[11.5px] text-slate-400">
                  Field &amp; automated monitoring
                </span>
              </div>

              <div className="divide-y divide-slate-200/80 rounded-lg border border-slate-200/80 bg-white">
                {insight.signals.map((sig) => (
                  <div
                    key={sig.id}
                    className={`flex gap-3.5 px-4 py-3.5 ${
                      sig.flaggedPricing ? "bg-amber-50/35" : ""
                    }`}
                  >
                    <div className="mt-0.5 shrink-0">
                      <span
                        className={`inline-flex items-center gap-1 rounded border px-2 py-0.5 text-[11px] font-medium ${
                          sig.sourceType === "Field app"
                            ? "border-slate-200 bg-slate-50 text-slate-700"
                            : "border-slate-200 bg-white text-slate-600"
                        }`}
                      >
                        {sig.sourceType === "Field app" ? (
                          <Smartphone className="h-3 w-3 text-slate-400" />
                        ) : (
                          <Globe className="h-3 w-3 text-slate-400" />
                        )}
                        {sig.sourceType}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[13px] leading-relaxed text-slate-800">
                        {renderHighlightedText(sig.text, sig.highlightedFragment)}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11.5px] text-slate-500">
                        <span className="font-medium text-slate-700">{sig.author}</span>
                        <span>·</span>
                        <span className="tabular-nums">{sig.date}</span>
                        <span>·</span>
                        <span>{sig.channel}</span>
                        <span>·</span>
                        <span>{sig.verification}</span>
                        {sig.flaggedPricing && (
                          <span className="ml-1 inline-flex items-center gap-1 rounded bg-amber-100/80 px-1.5 py-0.5 text-[11px] font-medium text-amber-800">
                            Pricing mention
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right action rail */}
          <div className="ci-hub-scroll col-span-5 flex flex-col justify-between overflow-y-auto border-l border-slate-200/80 bg-[#FAFAFB] px-6 py-6">
            <div className="space-y-6">
              {/* Compliance Resolution Module (2a) */}
              {isHeld && insight.complianceHold && (
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-500">
                      Compliance resolution
                    </span>
                    <span className="text-[11px] font-medium text-amber-700">
                      Action required
                    </span>
                  </div>

                  <div className="mt-2.5 rounded-lg border border-slate-200 bg-white p-4">
                    <div className="flex items-center gap-1.5 text-[12.5px] font-semibold text-slate-900">
                      <FileEdit className="h-3.5 w-3.5 text-[#0F294A]" />
                      Suggested redaction
                    </div>

                    <div className="mt-3">
                      <div className="text-[10.5px] font-medium uppercase tracking-[0.05em] text-slate-400">
                        Original, from field
                      </div>
                      <p className="mt-1 rounded-md border border-slate-100 bg-slate-50/70 px-2.5 py-2 text-[12.5px] leading-relaxed text-slate-700">
                        {renderStrikethroughDiff(
                          insight.complianceHold.originalText,
                          insight.complianceHold.flaggedFragment
                        )}
                      </p>
                    </div>

                    <div className="mt-3">
                      <div className="text-[10.5px] font-medium uppercase tracking-[0.05em] text-slate-400">
                        Compliant wording
                      </div>
                      <textarea
                        value={proposedWording}
                        onChange={(e) => setProposedWording(e.target.value)}
                        rows={2}
                        className="mt-1 w-full rounded-md border border-emerald-200 bg-emerald-50/25 px-2.5 py-2 text-[12.5px] leading-relaxed text-slate-900 focus:border-[#0F294A] focus:bg-white focus:outline-none"
                      />
                    </div>

                    <button
                      onClick={handleApplyComplianceEdit}
                      className="mt-3 flex h-9 w-full items-center justify-center gap-1.5 rounded-md bg-[#0F294A] px-3 text-[13px] font-medium text-white transition-colors hover:bg-[#0A1D36]"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Apply suggested edit
                    </button>

                    <div className="mt-3.5 border-t border-slate-100 pt-3">
                      <label className="flex cursor-pointer items-start gap-2.5">
                        <input
                          type="checkbox"
                          checked={isPublicPrice}
                          onChange={(e) => setIsPublicPrice(e.target.checked)}
                          className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 text-[#0F294A] focus:ring-[#0F294A]"
                        />
                        <span className="text-[12px] leading-snug text-slate-600">
                          <span className="font-medium text-slate-800">
                            The price is publicly available
                          </span>
                          <br />
                          Add the public source URL to keep it in.
                        </span>
                      </label>

                      {isPublicPrice && (
                        <div className="mt-2.5 flex gap-1.5">
                          <input
                            type="text"
                            value={publicSourceInput}
                            onChange={(e) => setPublicSourceInput(e.target.value)}
                            placeholder="https://nhs-supply-catalogue.uk/..."
                            className="h-8 flex-1 rounded-md border border-slate-200 bg-white px-2.5 text-[12px] text-slate-800 placeholder:text-slate-400 focus:border-[#0F294A] focus:outline-none"
                          />
                          <button
                            onClick={handleConfirmPublicSource}
                            disabled={!publicSourceInput.trim()}
                            className="h-8 rounded-md border border-slate-200 bg-white px-2.5 text-[12px] font-medium text-slate-800 hover:bg-slate-50 disabled:opacity-40"
                          >
                            Verify
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Send This Insight Module */}
              <div>
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-500">
                    Share this insight
                  </span>
                  {!isHeld && sentNow && (
                    <span className="inline-flex items-center gap-1 text-[11.5px] font-medium text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Sent
                    </span>
                  )}
                </div>

                {isHeld ? (
                  <div className="mt-2.5 flex items-start gap-2.5 rounded-lg border border-dashed border-slate-300 bg-slate-100/60 px-3.5 py-3 text-[12.5px] text-slate-500">
                    <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                    <span>
                      Sending is locked until the competitor price is removed or a
                      public source is verified.
                    </span>
                  </div>
                ) : (
                  <div className="mt-2.5 rounded-lg border border-slate-200 bg-white p-4">
                    <div>
                      <label className="text-[11.5px] font-medium text-slate-600">
                        To
                      </label>
                      <input
                        type="text"
                        value={recipientInput}
                        onChange={(e) => setRecipientInput(e.target.value)}
                        onKeyDown={handleAddRecipient}
                        placeholder="Add name, team or email and press Enter"
                        className="mt-1 h-8 w-full rounded-md border border-slate-200 bg-white px-2.5 text-[12.5px] text-slate-800 placeholder:text-slate-400 focus:border-[#0F294A] focus:outline-none"
                      />
                    </div>

                    <div className="mt-3">
                      <div className="text-[11px] font-medium text-slate-500">
                        Suggested recipients
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {recipients.map((person) => (
                          <span
                            key={person}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2 py-1 text-[12px] text-slate-700"
                          >
                            {person}
                            <button
                              onClick={() =>
                                setRecipients(recipients.filter((r) => r !== person))
                              }
                              className="text-slate-400 hover:text-slate-700"
                              title="Remove recipient"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </span>
                        ))}
                        <button
                          onClick={() => {
                            const next = "Regional Sales Director";
                            if (!recipients.includes(next)) {
                              setRecipients([...recipients, next]);
                            }
                          }}
                          className="inline-flex items-center gap-1 rounded-md border border-dashed border-slate-300 px-2 py-1 text-[12px] text-slate-500 transition-colors hover:border-slate-400 hover:text-slate-800"
                        >
                          <Plus className="h-3 w-3" />
                          Add person
                        </button>
                      </div>
                    </div>

                    <div className="mt-3.5">
                      <div className="flex items-center justify-between">
                        <label className="text-[11.5px] font-medium text-slate-600">
                          Message
                        </label>
                        <button
                          onClick={handleDraftMessage}
                          className="text-[11.5px] font-medium text-[#0F294A] underline decoration-[#0F294A]/30 underline-offset-2 transition-colors hover:decoration-[#0F294A]"
                        >
                          Draft note
                        </button>
                      </div>
                      <textarea
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        rows={4}
                        placeholder="Add context or recommended next steps for recipients..."
                        className="mt-1.5 w-full resize-none rounded-md border border-slate-200 bg-white px-2.5 py-2 text-[12.5px] leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-[#0F294A] focus:outline-none"
                      />
                    </div>

                    <button
                      onClick={handleSendInsight}
                      disabled={recipients.length === 0}
                      className="mt-3 flex h-9 w-full items-center justify-center gap-1.5 rounded-md bg-[#0F294A] px-3 text-[13px] font-medium text-white transition-colors hover:bg-[#0A1D36] disabled:opacity-40"
                    >
                      <Send className="h-3.5 w-3.5" />
                      {sentNow ? "Send again" : "Send this insight"}
                    </button>
                  </div>
                )}
              </div>

              {/* History */}
              <div>
                <span className="text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-500">
                  Activity history
                </span>
                <ul className="mt-2.5 space-y-2">
                  {insight.history.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-baseline gap-2.5 text-[12px] leading-snug"
                    >
                      <Clock className="mt-0.5 h-3 w-3 shrink-0 text-slate-400" />
                      <span className="shrink-0 font-medium text-slate-500 tabular-nums">
                        {item.timestamp}
                      </span>
                      <span className="text-slate-700">{item.description}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
