import React, { useState } from "react";
import {
  Check,
  Send,
  ChevronDown,
  ArrowRight,
  Pencil,
  Calendar,
  Mail,
  Users,
  Layers,
  CheckCircle2,
  ArrowLeft,
} from "lucide-react";
import { DIGEST_EXECUTIVE_SUMMARY, type InsightItem } from "./data";
import { UrgencyIndicator } from "./InsightModal";

interface WeeklyDigestViewProps {
  insights: InsightItem[];
  onBackToLibrary: () => void;
  onToggleInsightInDigest: (id: string) => void;
  onOpenInsight: (id: string) => void;
  onNotify: (msg: string) => void;
}

export function WeeklyDigestView({
  insights,
  onBackToLibrary,
  onToggleInsightInDigest,
  onOpenInsight,
  onNotify,
}: WeeklyDigestViewProps) {
  const [schedule, setSchedule] = useState("Fri 12 Dec · 10:00");
  const [channel, setChannel] = useState<"Email" | "Microsoft Teams">("Email");
  const [showInsightPicker, setShowInsightPicker] = useState(false);
  const [editingSummary, setEditingSummary] = useState(false);
  const [headline, setHeadline] = useState(DIGEST_EXECUTIVE_SUMMARY.headline);
  const [bullets, setBullets] = useState(DIGEST_EXECUTIVE_SUMMARY.bullets);
  const [digestSent, setDigestSent] = useState(false);

  const selectedInsights = insights.filter((i) => i.includedInDigest);

  const chapterBadgeStyle = (chapter: InsightItem["digestChapter"]) => {
    switch (chapter) {
      case "Supply chain":
        return "bg-sky-50 text-sky-800 border-sky-200/70";
      case "Launch":
        return "bg-slate-100 text-slate-700 border-slate-200/80";
      case "Tender":
        return "bg-amber-50 text-amber-800 border-amber-200/70";
      default:
        return "bg-slate-100 text-slate-700 border-slate-200/80";
    }
  };

  return (
    <div className="mx-auto max-w-[1040px] px-7 py-6">
      {/* Page Header & 2-Step Indicator */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <button
            onClick={onBackToLibrary}
            className="inline-flex items-center gap-1.5 text-[12px] font-medium text-slate-500 transition-colors hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Insights Library
          </button>
          <h1 className="mt-1.5 text-[22px] font-semibold tracking-[-0.025em] text-slate-950">
            Week 50 Digest
          </h1>
          <p className="mt-0.5 text-[13px] text-slate-500">
            Automatically compiled from this week&apos;s verified insights. Review how
            recipients will see it before sending.
          </p>
        </div>

        {/* Crisp Stepper */}
        <div className="mt-2 flex items-center gap-2.5 text-[12.5px]">
          <span className="inline-flex items-center gap-1.5 font-medium text-emerald-700">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-50 border border-emerald-200">
              <Check className="h-3 w-3" />
            </span>
            Review
          </span>
          <span className="h-px w-8 bg-slate-300" />
          <span className="inline-flex items-center gap-1.5 font-semibold text-[#0F294A]">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#0F294A] text-[11px] text-white">
              2
            </span>
            Send digest
          </span>
        </div>
      </div>

      {/* Compact Delivery Configuration Toolbar */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-4">
          {/* Schedule */}
          <div>
            <div className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-slate-400">
              When
            </div>
            <button
              onClick={() =>
                setSchedule((prev) =>
                  prev === "Fri 12 Dec · 10:00"
                    ? "Send immediately"
                    : "Fri 12 Dec · 10:00"
                )
              }
              className="mt-1 inline-flex h-8 items-center gap-2 rounded-md border border-slate-200 bg-white px-2.5 text-[12.5px] font-medium text-slate-800 hover:bg-slate-50 tabular-nums"
            >
              <Calendar className="h-3.5 w-3.5 text-slate-400" />
              {schedule}
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            </button>
          </div>

          {/* Channel */}
          <div>
            <div className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-slate-400">
              Channel
            </div>
            <button
              onClick={() =>
                setChannel((c) => (c === "Email" ? "Microsoft Teams" : "Email"))
              }
              className="mt-1 inline-flex h-8 items-center gap-2 rounded-md border border-slate-200 bg-white px-2.5 text-[12.5px] font-medium text-slate-800 hover:bg-slate-50"
            >
              <Mail className="h-3.5 w-3.5 text-slate-400" />
              {channel}
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            </button>
          </div>

          {/* Recipients */}
          <div>
            <div className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-slate-400">
              Recipients
            </div>
            <button
              onClick={() =>
                onNotify("Distribution list: EMEA Marketing, Country Leads, Franchise Heads (52)")
              }
              className="mt-1 inline-flex h-8 items-center gap-2 rounded-md border border-slate-200 bg-white px-2.5 text-[12.5px] font-medium text-slate-800 hover:bg-slate-50 tabular-nums"
            >
              <Users className="h-3.5 w-3.5 text-slate-400" />
              52 recipients · 3 groups
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            </button>
          </div>

          {/* Insights selector */}
          <div className="relative">
            <div className="text-[10.5px] font-semibold uppercase tracking-[0.06em] text-slate-400">
              Insights
            </div>
            <button
              onClick={() => setShowInsightPicker((s) => !s)}
              className="mt-1 inline-flex h-8 items-center gap-2 rounded-md border border-slate-200 bg-white px-2.5 text-[12.5px] font-medium text-slate-800 hover:bg-slate-50 tabular-nums"
            >
              <Layers className="h-3.5 w-3.5 text-slate-400" />
              {selectedInsights.length} selected
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            </button>

            {showInsightPicker && (
              <div className="absolute left-0 top-14 z-30 w-[340px] rounded-lg border border-slate-200 bg-white p-2 shadow-lg">
                <div className="px-2 py-1.5 text-[11px] font-semibold uppercase tracking-[0.05em] text-slate-400">
                  Include in Week 50 Digest
                </div>
                <div className="max-h-60 space-y-0.5 overflow-y-auto">
                  {insights.map((item) => {
                    const held = Boolean(
                      item.complianceHold && !item.complianceHold.resolved
                    );
                    return (
                      <label
                        key={item.id}
                        className={`flex items-start gap-2.5 rounded-md px-2 py-2 text-[12.5px] ${
                          held
                            ? "cursor-not-allowed opacity-50"
                            : "cursor-pointer hover:bg-slate-50"
                        }`}
                      >
                        <input
                          type="checkbox"
                          disabled={held}
                          checked={item.includedInDigest}
                          onChange={() => onToggleInsightInDigest(item.id)}
                          className="mt-0.5 h-3.5 w-3.5 rounded border-slate-300 text-[#0F294A]"
                        />
                        <div className="min-w-0 flex-1">
                          <div className="truncate font-medium text-slate-800">
                            {item.shortTitle}
                          </div>
                          <div className="text-[11px] text-slate-500">
                            {item.marketLabel} · {held ? "Held for compliance" : item.urgency}
                          </div>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 self-end">
          <button
            onClick={() => onNotify("Test digest sent to ci.lead@company.com")}
            className="inline-flex h-8 items-center rounded-md border border-slate-200 bg-white px-3 text-[12.5px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            Send a test to me
          </button>
          <button
            onClick={() => {
              setDigestSent(true);
              onNotify(`Week 50 digest scheduled (${schedule}) for 52 recipients`);
            }}
            className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#0F294A] px-3.5 text-[12.5px] font-medium text-white transition-colors hover:bg-[#0A1D36]"
          >
            {digestSent ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                Scheduled
              </>
            ) : (
              <>
                <Send className="h-3.5 w-3.5" />
                Send digest
              </>
            )}
          </button>
        </div>
      </div>

      {/* Live Email Digest Preview Card */}
      <div className="mt-5 overflow-hidden rounded-xl border border-slate-200/90 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
        {/* Digest Masthead */}
        <div className="flex items-center justify-between bg-[#0F294A] px-6 py-3.5 text-white">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-6 items-center rounded bg-white/12 px-2 text-[11.5px] font-semibold tracking-tight text-white">
              CI Hub
            </span>
            <span className="text-[14.5px] font-semibold tracking-[-0.01em]">
              Weekly digest
            </span>
            <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11.5px] text-slate-200 tabular-nums">
              Week 50
            </span>
            <span className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11.5px] text-slate-200 tabular-nums">
              {selectedInsights.length} insight{selectedInsights.length === 1 ? "" : "s"}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[11.5px] text-slate-300">
              Compiled overnight · Reviewed by CI Lead
            </span>
            <button
              onClick={() => setEditingSummary((e) => !e)}
              className="inline-flex h-7 items-center gap-1.5 rounded-md border border-white/20 bg-white/10 px-2.5 text-[12px] font-medium text-white transition-colors hover:bg-white/20"
            >
              <Pencil className="h-3 w-3" />
              {editingSummary ? "Done editing" : "Edit text"}
            </button>
          </div>
        </div>

        {/* 2-Column Digest Body */}
        <div className="grid grid-cols-12">
          {/* Left: Executive Summary */}
          <div className="col-span-4 flex flex-col justify-between border-r border-slate-200/80 bg-[#F5F8FA] p-6">
            <div>
              <div className="text-[10.5px] font-semibold uppercase tracking-[0.07em] text-[#0F294A]/70">
                Executive summary
              </div>

              {editingSummary ? (
                <textarea
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  rows={4}
                  className="mt-2.5 w-full rounded-md border border-[#0F294A]/30 bg-white px-2.5 py-2 text-[14.5px] font-semibold leading-snug text-slate-900 focus:outline-none"
                />
              ) : (
                <h2 className="mt-2.5 text-[15.5px] font-semibold leading-[1.4] tracking-[-0.015em] text-slate-950">
                  {headline}
                </h2>
              )}

              <div className="mt-4 space-y-2.5">
                {bullets.map((bullet, idx) => (
                  <div
                    key={idx}
                    className="rounded-md border border-slate-200/70 bg-white px-3.5 py-2.5 text-[12.5px] leading-snug text-slate-700"
                  >
                    {editingSummary ? (
                      <input
                        value={bullet}
                        onChange={(e) => {
                          const next = [...bullets];
                          next[idx] = e.target.value;
                          setBullets(next);
                        }}
                        className="w-full bg-transparent text-[12.5px] text-slate-800 focus:outline-none"
                      />
                    ) : (
                      bullet
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 pt-4">
              <button
                onClick={onBackToLibrary}
                className="inline-flex h-9 items-center gap-2 rounded-md bg-[#0F294A] px-4 text-[12.5px] font-medium text-white transition-colors hover:bg-[#0A1D36]"
              >
                Open Insights Library
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Right: Highlights by Chapter */}
          <div className="col-span-8 flex flex-col justify-between bg-white p-6">
            <div>
              <div className="text-[10.5px] font-semibold uppercase tracking-[0.07em] text-slate-400">
                Highlights by chapter
              </div>

              <div className="mt-3 overflow-hidden">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-slate-200/80 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-slate-400">
                      <th className="pb-2.5 pr-3 w-[108px]">Chapter</th>
                      <th className="pb-2.5 pr-4">Insight</th>
                      <th className="pb-2.5 pr-3 w-[84px]">Markets</th>
                      <th className="pb-2.5 text-right w-[86px]">Urgency</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {selectedInsights.map((item) => (
                      <tr
                        key={item.id}
                        onClick={() => onOpenInsight(item.id)}
                        className="group cursor-pointer transition-colors hover:bg-slate-50/80"
                      >
                        <td className="py-3.5 pr-3 align-top">
                          <span
                            className={`inline-flex rounded border px-2 py-0.5 text-[11px] font-medium ${chapterBadgeStyle(
                              item.digestChapter
                            )}`}
                          >
                            {item.digestChapter}
                          </span>
                        </td>
                        <td className="py-3.5 pr-4 align-top">
                          <div className="text-[13.5px] font-medium leading-snug text-slate-900 group-hover:text-[#0F294A]">
                            {item.title}
                          </div>
                          <p className="mt-0.5 text-[12.5px] leading-snug text-slate-500">
                            {item.digestSummary}
                          </p>
                        </td>
                        <td className="py-3.5 pr-3 align-top text-[12px] font-medium text-slate-600 tabular-nums">
                          {item.marketLabel}
                        </td>
                        <td className="py-3.5 align-top text-right">
                          <UrgencyIndicator urgency={item.urgency} />
                        </td>
                      </tr>
                    ))}
                    {selectedInsights.length === 0 && (
                      <tr>
                        <td
                          colSpan={4}
                          className="py-10 text-center text-[13px] text-slate-400"
                        >
                          No insights selected. Use the Insights selector above to add
                          items to this digest.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-3.5 text-[11.5px] text-slate-400">
              <span>Endoscopy EMEA · Competitive Intelligence</span>
              <span className="tabular-nums">Internal use only · Expires 8 Jan 2027</span>
            </div>
          </div>
        </div>
      </div>

      {/* Subtle footer caption */}
      <p className="mt-3 text-[12px] text-slate-400">
        This preview matches what the 52 recipients receive via {channel}: one concise
        summary, chapter highlights, and direct links into CI Hub.
      </p>
    </div>
  );
}
