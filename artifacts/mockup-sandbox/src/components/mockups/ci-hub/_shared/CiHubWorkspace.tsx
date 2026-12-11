import React, { useState, useMemo, useEffect } from "react";
import {
  Search,
  ChevronDown,
  AlertCircle,
  ArrowRight,
  ShieldAlert,
  LayoutGrid,
  Activity,
  FileText,
  Globe,
  Send,
  SlidersHorizontal,
  Check,
  X,
  Inbox,
} from "lucide-react";
import { INITIAL_INSIGHTS, type InsightItem } from "./data";
import { InsightModal, UrgencyIndicator, StrengthBars } from "./InsightModal";
import { WeeklyDigestView } from "./WeeklyDigestView";
import "../_group.css";

export type WorkspaceView = "library" | "digest" | "landscape" | "health";

interface CiHubWorkspaceProps {
  initialView?: WorkspaceView;
  initialInsightId?: string | null;
}

export function CiHubWorkspace({
  initialView = "library",
  initialInsightId = null,
}: CiHubWorkspaceProps) {
  const [activeView, setActiveView] = useState<WorkspaceView>(initialView);
  const [insights, setInsights] = useState<InsightItem[]>(INITIAL_INSIGHTS);
  const [openInsightId, setOpenInsightId] = useState<string | null>(initialInsightId);

  // Filters
  const [activeTab, setActiveTab] = useState<"all" | "new" | "held" | "sent">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [competitorFilter, setCompetitorFilter] = useState<string>("All");
  const [countryFilter, setCountryFilter] = useState<string>("All");
  const [franchiseFilter, setFranchiseFilter] = useState<string>("All");
  const [urgentOnly, setUrgentOnly] = useState(false);
  const [regionScope, setRegionScope] = useState<"All EMEA" | "Western Europe" | "Nordics" | "UK & Ireland">("All EMEA");

  // Toast feedback
  const [toast, setToast] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToast(msg);
  };
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3200);
    return () => clearTimeout(t);
  }, [toast]);

  // Escape key closes modal
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && openInsightId) {
        setOpenInsightId(null);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openInsightId]);

  const competitors = useMemo(
    () => ["All", ...Array.from(new Set(insights.map((i) => i.competitor)))],
    [insights]
  );
  const countries = useMemo(
    () => ["All", "IT", "ES", "FR", "DK", "DE", "NL", "UK", "Global"],
    []
  );
  const franchises = useMemo(
    () => ["All", ...Array.from(new Set(insights.map((i) => i.franchise)))],
    [insights]
  );

  const counts = useMemo(() => {
    const all = insights.length;
    const newCount = insights.filter((i) => i.status === "new").length;
    const heldCount = insights.filter(
      (i) => i.complianceHold && !i.complianceHold.resolved
    ).length;
    const sentCount = insights.filter((i) => i.status === "sent").length;
    const urgentCount = insights.filter((i) => i.urgency === "High").length;
    return { all, newCount, heldCount, sentCount, urgentCount };
  }, [insights]);

  const filteredInsights = useMemo(() => {
    return insights.filter((item) => {
      if (activeTab === "new" && item.status !== "new") return false;
      if (activeTab === "sent" && item.status !== "sent") return false;
      if (
        activeTab === "held" &&
        !(item.complianceHold && !item.complianceHold.resolved)
      )
        return false;
      if (urgentOnly && item.urgency !== "High") return false;
      if (competitorFilter !== "All" && item.competitor !== competitorFilter)
        return false;
      if (countryFilter !== "All" && !item.markets.includes(countryFilter))
        return false;
      if (franchiseFilter !== "All" && item.franchise !== franchiseFilter)
        return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const hay = `${item.title} ${item.shortTitle} ${item.competitor} ${item.category} ${item.marketLabel} ${item.franchise}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    insights,
    activeTab,
    urgentOnly,
    competitorFilter,
    countryFilter,
    franchiseFilter,
    searchQuery,
  ]);

  const thisWeekInsights = filteredInsights.filter((i) => i.group === "This week");
  const keepWatchingInsights = filteredInsights.filter(
    (i) => i.group === "Keep watching"
  );

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    competitorFilter !== "All" ||
    countryFilter !== "All" ||
    franchiseFilter !== "All" ||
    urgentOnly;

  const clearAllFilters = () => {
    setSearchQuery("");
    setCompetitorFilter("All");
    setCountryFilter("All");
    setFranchiseFilter("All");
    setUrgentOnly(false);
    setActiveTab("all");
  };

  const handleUpdateInsight = (updated: InsightItem) => {
    setInsights((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
  };

  const handleToggleInsightInDigest = (id: string) => {
    setInsights((prev) =>
      prev.map((i) =>
        i.id === id ? { ...i, includedInDigest: !i.includedInDigest } : i
      )
    );
  };

  const openInsightIndex = openInsightId
    ? insights.findIndex((i) => i.id === openInsightId)
    : -1;
  const openInsight = openInsightIndex >= 0 ? insights[openInsightIndex] : null;

  const renderTableRow = (item: InsightItem) => {
    const isHeld = Boolean(item.complianceHold && !item.complianceHold.resolved);
    return (
      <tr
        key={item.id}
        onClick={() => setOpenInsightId(item.id)}
        className={`group cursor-pointer transition-colors ${
          isHeld ? "bg-amber-50/25 hover:bg-amber-50/55" : "hover:bg-slate-50/90"
        }`}
      >
        <td className="py-3.5 pl-5 pr-4">
          <div className="flex items-center gap-2">
            {item.status === "new" && !isHeld && (
              <span
                className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#0F294A]"
                title="New insight"
              />
            )}
            <span className="text-[13.5px] font-medium text-slate-900 group-hover:text-[#0F294A]">
              {item.shortTitle}
            </span>
            {isHeld && (
              <span className="inline-flex items-center gap-1 rounded border border-amber-200/90 bg-amber-50 px-1.5 py-0.5 text-[11px] font-medium text-amber-800">
                <ShieldAlert className="h-3 w-3" />
                Pricing mention
              </span>
            )}
            {item.status === "sent" && (
              <span className="inline-flex items-center gap-0.5 rounded bg-emerald-50 px-1.5 py-0.5 text-[11px] font-medium text-emerald-700">
                <Check className="h-2.5 w-2.5" />
                Sent
              </span>
            )}
          </div>
          <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11.5px] text-slate-500">
            <span className="rounded bg-slate-100/90 px-1.5 py-0.5 text-slate-600">
              {item.category}
            </span>
            <span className="text-slate-300">·</span>
            <span className="font-medium text-slate-600">{item.competitor}</span>
            <span className="text-slate-300">·</span>
            <span className="tabular-nums">{item.marketLabel}</span>
            <span className="text-slate-300">·</span>
            <span className="tabular-nums">
              {item.signals.length} signal{item.signals.length === 1 ? "" : "s"}
            </span>
          </div>
        </td>
        <td className="w-[120px] py-3.5 px-3 align-middle">
          <UrgencyIndicator urgency={item.urgency} />
        </td>
        <td className="w-[136px] py-3.5 px-3 align-middle">
          <StrengthBars strength={item.strength} />
        </td>
        <td className="w-[110px] py-3.5 pl-3 pr-5 text-right align-middle">
          {isHeld ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setOpenInsightId(item.id);
              }}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-amber-300 bg-amber-50 px-2.5 text-[12px] font-medium text-amber-900 transition-colors hover:bg-amber-100"
            >
              Review
            </button>
          ) : (
            <button
              onClick={(e) => {
                e.stopPropagation();
                setOpenInsightId(item.id);
              }}
              className="inline-flex h-7 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 text-[12px] font-medium text-slate-700 transition-colors group-hover:border-[#0F294A] group-hover:bg-[#0F294A] group-hover:text-white"
            >
              Open
            </button>
          )}
        </td>
      </tr>
    );
  };

  return (
    <div className="ci-hub-root flex h-screen w-full overflow-hidden bg-[#FAFAFB]">
      {/* Persistent Refined Left Sidebar */}
      <aside className="flex w-[224px] shrink-0 flex-col justify-between border-r border-slate-200/80 bg-[#F7F8FA]">
        <div>
          {/* Brand mark */}
          <div className="flex h-12 items-center gap-2.5 border-b border-slate-200/70 px-4">
            <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[#0F294A] text-[11px] font-bold tracking-tight text-white">
              CI
            </div>
            <div className="min-w-0 leading-tight">
              <div className="text-[13.5px] font-semibold tracking-[-0.015em] text-slate-950">
                CI Hub
              </div>
              <div className="text-[11px] text-slate-500 truncate">
                Endoscopy EMEA
              </div>
            </div>
          </div>

          {/* Primary Navigation */}
          <nav className="mt-3 space-y-0.5 px-2.5">
            <div className="px-2 pb-1.5 pt-1 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-slate-400">
              Intelligence
            </div>
            <button
              onClick={() => setActiveView("library")}
              className={`flex w-full items-center justify-between rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors ${
                activeView === "library"
                  ? "bg-white text-[#0F294A] shadow-[0_1px_2px_rgba(15,23,42,0.06)] ring-1 ring-slate-200/80"
                  : "text-slate-600 hover:bg-slate-200/50 hover:text-slate-900"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <Inbox className="h-4 w-4 shrink-0" />
                Insights Library
              </span>
              {counts.newCount > 0 && (
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[11px] font-semibold tabular-nums leading-none ${
                    activeView === "library"
                      ? "bg-[#0F294A] text-white"
                      : "bg-slate-200 text-slate-700"
                  }`}
                >
                  {counts.newCount}
                </span>
              )}
            </button>

            <button
              onClick={() => setActiveView("digest")}
              className={`flex w-full items-center justify-between rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors ${
                activeView === "digest"
                  ? "bg-white text-[#0F294A] shadow-[0_1px_2px_rgba(15,23,42,0.06)] ring-1 ring-slate-200/80"
                  : "text-slate-600 hover:bg-slate-200/50 hover:text-slate-900"
              }`}
            >
              <span className="flex items-center gap-2.5">
                <FileText className="h-4 w-4 shrink-0" />
                Weekly Digest
              </span>
              <span className="text-[11px] text-slate-400 tabular-nums">W50</span>
            </button>

            <div className="px-2 pb-1.5 pt-4 text-[10.5px] font-semibold uppercase tracking-[0.06em] text-slate-400">
              Monitoring
            </div>

            <button
              onClick={() => {
                setActiveView("landscape");
              }}
              className={`flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors ${
                activeView === "landscape"
                  ? "bg-white text-[#0F294A] shadow-[0_1px_2px_rgba(15,23,42,0.06)] ring-1 ring-slate-200/80"
                  : "text-slate-600 hover:bg-slate-200/50 hover:text-slate-900"
              }`}
            >
              <LayoutGrid className="h-4 w-4 shrink-0" />
              Landscape
            </button>

            <button
              onClick={() => {
                setActiveView("health");
              }}
              className={`flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-[13px] font-medium transition-colors ${
                activeView === "health"
                  ? "bg-white text-[#0F294A] shadow-[0_1px_2px_rgba(15,23,42,0.06)] ring-1 ring-slate-200/80"
                  : "text-slate-600 hover:bg-slate-200/50 hover:text-slate-900"
              }`}
            >
              <Activity className="h-4 w-4 shrink-0" />
              Health Dashboard
            </button>
          </nav>
        </div>

        {/* Bottom User Profile */}
        <div className="border-t border-slate-200/70 p-3">
          <div className="flex items-center gap-2.5 rounded-md px-1.5 py-1">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-slate-200 bg-white text-[11px] font-semibold text-[#0F294A]">
              CL
            </div>
            <div className="min-w-0 leading-tight">
              <div className="truncate text-[12.5px] font-medium text-slate-900">
                CI Lead
              </div>
              <div className="truncate text-[11px] text-slate-500">
                Upstream EMEA Marketing
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Compact Global Navigation Header */}
        <header className="flex h-12 shrink-0 items-center justify-between border-b border-slate-200/80 bg-white px-7">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() =>
                setRegionScope((prev) =>
                  prev === "All EMEA"
                    ? "Western Europe"
                    : prev === "Western Europe"
                    ? "Nordics"
                    : prev === "Nordics"
                    ? "UK & Ireland"
                    : "All EMEA"
                )
              }
              className="inline-flex h-7 items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 text-[12px] font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <Globe className="h-3.5 w-3.5 text-slate-400" />
              {regionScope}
              <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
            </button>

            <span className="rounded-md bg-slate-100 px-2 py-1 text-[11.5px] font-medium text-slate-600">
              CI Lead view
            </span>
          </div>

          <div className="flex items-center gap-3 text-[12px] text-slate-500">
            <span className="inline-flex items-center gap-1.5 tabular-nums">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Updated today, 06:00 · 46 signals linked into 6 insights
            </span>
            <span className="h-3.5 w-px bg-slate-200" />
            <span className="rounded border border-slate-200 px-1.5 py-0.5 text-[11px] text-slate-500">
              Illustrative data
            </span>
          </div>
        </header>

        {/* Scrollable Workspace View */}
        <main className="ci-hub-scroll relative flex-1 overflow-y-auto">
          {activeView === "library" && (
            <div className="mx-auto max-w-[1040px] px-7 py-6 pb-24">
              {/* Header + Compact Inline Metrics (No oversized KPI cards) */}
              <div className="flex items-end justify-between gap-6">
                <div>
                  <h1 className="text-[22px] font-semibold tracking-[-0.025em] text-slate-950">
                    All Insights
                  </h1>
                  <p className="mt-0.5 text-[13px] text-slate-500">
                    Synthesised from field reports and online monitoring, ranked by
                    urgency and signal strength.
                  </p>
                </div>

                {/* Compact Metric Strip */}
                <div className="flex items-center divide-x divide-slate-200 rounded-lg border border-slate-200/90 bg-white">
                  <button
                    onClick={() => {
                      setActiveTab("all");
                      setUrgentOnly(false);
                    }}
                    className="px-4 py-2 text-left transition-colors hover:bg-slate-50"
                  >
                    <div className="text-[11px] font-medium text-slate-400">
                      This week
                    </div>
                    <div className="mt-0.5 flex items-baseline gap-1.5 tabular-nums">
                      <span className="text-[16px] font-semibold text-slate-950">
                        {counts.all}
                      </span>
                      <span className="text-[11px] text-slate-400">46 signals</span>
                    </div>
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab("new");
                      setUrgentOnly(false);
                    }}
                    className="px-4 py-2 text-left transition-colors hover:bg-slate-50"
                  >
                    <div className="text-[11px] font-medium text-slate-400">New</div>
                    <div className="mt-0.5 flex items-baseline gap-1.5 tabular-nums">
                      <span className="text-[16px] font-semibold text-[#0F294A]">
                        {counts.newCount}
                      </span>
                      <span className="text-[11px] text-slate-400">unreviewed</span>
                    </div>
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab("sent");
                      setUrgentOnly(false);
                    }}
                    className="px-4 py-2 text-left transition-colors hover:bg-slate-50"
                  >
                    <div className="text-[11px] font-medium text-slate-400">Sent</div>
                    <div className="mt-0.5 flex items-baseline gap-1.5 tabular-nums">
                      <span className="text-[16px] font-semibold text-slate-950">
                        {counts.sentCount}
                      </span>
                      <span className="text-[11px] text-slate-400">2 Dec digest</span>
                    </div>
                  </button>
                </div>
              </div>

              {/* Restrained Urgent Attention Bar (replaces loud red alert banner) */}
              {counts.urgentCount > 0 && (
                <div className="mt-5 flex items-center justify-between gap-4 rounded-lg border border-red-200/80 border-l-[3px] border-l-red-600 bg-white px-4 py-2.5">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
                    <div className="truncate text-[13px] text-slate-700">
                      <span className="font-semibold text-slate-950">
                        {counts.urgentCount} urgent insights:
                      </span>{" "}
                      Olympus backorder on biopsy forceps and snares · Cook Medical
                      biliary stents reaching end of life
                    </div>
                  </div>
                  <button
                    onClick={() => setUrgentOnly((u) => !u)}
                    className={`shrink-0 inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[12px] font-medium transition-colors ${
                      urgentOnly
                        ? "bg-red-700 text-white"
                        : "border border-red-200 bg-red-50/70 text-red-800 hover:bg-red-100/80"
                    }`}
                  >
                    {urgentOnly ? "Showing urgent" : "Review urgent"}
                    {!urgentOnly && <ArrowRight className="h-3 w-3" />}
                  </button>
                </div>
              )}

              {/* Unified Tabs + Search & Filter Bar */}
              <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                {/* Segmented Tabs */}
                <div className="inline-flex items-center rounded-lg border border-slate-200/90 bg-slate-100/70 p-0.5 text-[12.5px]">
                  {[
                    { key: "all", label: "All", count: counts.all },
                    { key: "new", label: "New", count: counts.newCount },
                    { key: "held", label: "Compliance hold", count: counts.heldCount },
                    { key: "sent", label: "Sent", count: counts.sentCount },
                  ].map((tab) => (
                    <button
                      key={tab.key}
                      onClick={() =>
                        setActiveTab(tab.key as "all" | "new" | "held" | "sent")
                      }
                      className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 font-medium transition-all ${
                        activeTab === tab.key
                          ? "bg-white text-slate-950 shadow-[0_1px_2px_rgba(15,23,42,0.06)]"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {tab.label}
                      <span
                        className={`text-[11px] tabular-nums ${
                          activeTab === tab.key ? "text-slate-500" : "text-slate-400"
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Search + Compact Filters */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="relative">
                    <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search insights, competitors..."
                      className="h-8 w-[220px] rounded-md border border-slate-200 bg-white pl-8 pr-2.5 text-[12.5px] text-slate-800 placeholder:text-slate-400 focus:border-[#0F294A] focus:outline-none"
                    />
                  </div>

                  <select
                    value={competitorFilter}
                    onChange={(e) => setCompetitorFilter(e.target.value)}
                    aria-label="Filter by competitor"
                    className="h-8 rounded-md border border-slate-200 bg-white px-2.5 text-[12.5px] font-medium text-slate-700 focus:border-[#0F294A] focus:outline-none"
                  >
                    {competitors.map((c) => (
                      <option key={c} value={c}>
                        {c === "All" ? "Competitor" : c}
                      </option>
                    ))}
                  </select>

                  <select
                    value={countryFilter}
                    onChange={(e) => setCountryFilter(e.target.value)}
                    aria-label="Filter by country"
                    className="h-8 rounded-md border border-slate-200 bg-white px-2.5 text-[12.5px] font-medium text-slate-700 focus:border-[#0F294A] focus:outline-none"
                  >
                    {countries.map((c) => (
                      <option key={c} value={c}>
                        {c === "All" ? "Market" : c}
                      </option>
                    ))}
                  </select>

                  <select
                    value={franchiseFilter}
                    onChange={(e) => setFranchiseFilter(e.target.value)}
                    aria-label="Filter by franchise"
                    className="h-8 max-w-[140px] rounded-md border border-slate-200 bg-white px-2.5 text-[12.5px] font-medium text-slate-700 focus:border-[#0F294A] focus:outline-none"
                  >
                    {franchises.map((f) => (
                      <option key={f} value={f}>
                        {f === "All" ? "Franchise" : f}
                      </option>
                    ))}
                  </select>

                  {hasActiveFilters && (
                    <button
                      onClick={clearAllFilters}
                      className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-[12px] font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                    >
                      <X className="h-3 w-3" />
                      Clear
                    </button>
                  )}
                </div>
              </div>

              {/* High-Density Interactive Insights Table */}
              <div className="mt-4 overflow-hidden rounded-xl border border-slate-200/90 bg-white">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-slate-200/80 bg-[#FAFAFB] text-[11px] font-semibold uppercase tracking-[0.06em] text-slate-400">
                      <th className="py-2.5 pl-5 pr-4">Insight</th>
                      <th className="w-[120px] py-2.5 px-3">Urgency</th>
                      <th className="w-[136px] py-2.5 px-3">Strength</th>
                      <th className="w-[110px] py-2.5 pl-3 pr-5 text-right">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {/* Group: This week */}
                    {thisWeekInsights.length > 0 && (
                      <>
                        <tr className="bg-slate-50/75">
                          <td
                            colSpan={4}
                            className="border-y border-slate-200/60 py-2 pl-5 pr-5"
                          >
                            <div className="flex items-center gap-2 text-[12px]">
                              <span className="font-semibold text-[#0F294A]">
                                This week
                              </span>
                              <span className="text-slate-400 tabular-nums">
                                {thisWeekInsights.length} insight
                                {thisWeekInsights.length === 1 ? "" : "s"} · most
                                urgent first
                              </span>
                            </div>
                          </td>
                        </tr>
                        {thisWeekInsights.map(renderTableRow)}
                      </>
                    )}

                    {/* Group: Keep watching */}
                    {keepWatchingInsights.length > 0 && (
                      <>
                        <tr className="bg-slate-50/75">
                          <td
                            colSpan={4}
                            className="border-y border-slate-200/60 py-2 pl-5 pr-5"
                          >
                            <div className="flex items-center gap-2 text-[12px]">
                              <span className="font-semibold text-slate-700">
                                Keep watching
                              </span>
                              <span className="text-slate-400 tabular-nums">
                                {keepWatchingInsights.length} insight
                                {keepWatchingInsights.length === 1 ? "" : "s"} · low
                                urgency, for awareness
                              </span>
                            </div>
                          </td>
                        </tr>
                        {keepWatchingInsights.map(renderTableRow)}
                      </>
                    )}

                    {filteredInsights.length === 0 && (
                      <tr>
                        <td
                          colSpan={4}
                          className="py-12 text-center text-[13px] text-slate-500"
                        >
                          No insights match your current filters.{" "}
                          <button
                            onClick={clearAllFilters}
                            className="font-medium text-[#0F294A] underline underline-offset-2"
                          >
                            Reset filters
                          </button>
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {activeView === "digest" && (
            <WeeklyDigestView
              insights={insights}
              onBackToLibrary={() => setActiveView("library")}
              onToggleInsightInDigest={handleToggleInsightInDigest}
              onOpenInsight={(id) => setOpenInsightId(id)}
              onNotify={showToast}
            />
          )}

          {(activeView === "landscape" || activeView === "health") && (
            <div className="mx-auto max-w-[1040px] px-7 py-10">
              <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
                <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-[#0F294A]">
                  {activeView === "landscape" ? (
                    <LayoutGrid className="h-5 w-5" />
                  ) : (
                    <Activity className="h-5 w-5" />
                  )}
                </div>
                <h2 className="mt-3 text-[16px] font-semibold text-slate-900">
                  {activeView === "landscape"
                    ? "Competitive Landscape"
                    : "Signal Health Dashboard"}
                </h2>
                <p className="mx-auto mt-1 max-w-md text-[13px] text-slate-500">
                  {activeView === "landscape"
                    ? "Competitor matrix across Olympus, Cook Medical, Micro-Tech, and STERIS for Endoscopy EMEA."
                    : "Field adoption, signal volume, and compliance turnaround metrics across EMEA markets."}
                </p>
                <button
                  onClick={() => setActiveView("library")}
                  className="mt-4 inline-flex h-8 items-center gap-1.5 rounded-md bg-[#0F294A] px-3.5 text-[12.5px] font-medium text-white hover:bg-[#0A1D36]"
                >
                  Return to Insights Library
                </button>
              </div>
            </div>
          )}
        </main>

        {/* Sleek Docked Weekly Digest Bar (Library View) */}
        {activeView === "library" && (
          <div className="shrink-0 border-t border-slate-200/80 bg-white/95 px-7 py-3 backdrop-blur-sm">
            <div className="mx-auto flex max-w-[1040px] items-center justify-between gap-4 rounded-lg bg-[#0F294A] px-5 py-3 text-white">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-md bg-white/12">
                  <Send className="h-4 w-4 text-white" />
                </div>
                <div>
                  <div className="text-[13.5px] font-semibold tracking-[-0.01em]">
                    Week 50 Digest
                  </div>
                  <div className="text-[12px] text-slate-300 tabular-nums">
                    {insights.filter((i) => i.includedInDigest).length} insights
                    selected · {counts.newCount} new this week
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  onClick={() => setActiveView("digest")}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md border border-white/20 bg-white/8 px-3 text-[12.5px] font-medium text-white transition-colors hover:bg-white/15"
                >
                  <SlidersHorizontal className="h-3.5 w-3.5" />
                  Personalise selection
                </button>
                <button
                  onClick={() => setActiveView("digest")}
                  className="inline-flex h-8 items-center gap-1.5 rounded-md bg-white px-3.5 text-[12.5px] font-semibold text-[#0F294A] transition-colors hover:bg-slate-100"
                >
                  Review &amp; send digest
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Contextual Insight Detail / Compliance Review Modal Overlay */}
      {openInsight && (
        <InsightModal
          insight={openInsight}
          currentIndex={openInsightIndex}
          totalCount={insights.length}
          onClose={() => setOpenInsightId(null)}
          onPrev={() => {
            if (openInsightIndex > 0) {
              setOpenInsightId(insights[openInsightIndex - 1].id);
            }
          }}
          onNext={() => {
            if (openInsightIndex < insights.length - 1) {
              setOpenInsightId(insights[openInsightIndex + 1].id);
            }
          }}
          onUpdateInsight={handleUpdateInsight}
          onNotify={showToast}
        />
      )}

      {/* Subtle Toast Feedback */}
      {toast && (
        <div className="fixed bottom-5 right-6 z-[60] flex items-center gap-2 rounded-lg border border-slate-800 bg-slate-900 px-3.5 py-2.5 text-[12.5px] font-medium text-white shadow-lg">
          <Check className="h-3.5 w-3.5 text-emerald-400" />
          {toast}
        </div>
      )}
    </div>
  );
}
