import type { Lane, Metric } from "@/a2/_shared/Drawer";
import { BACKORDER_CHART_LANES, BACKORDER_SIGNALS, INSIGHTS, type InsightRowData } from "@/a2/_shared/data";
import { EXTRA_AFTER, EXTRA_CONTENT, EXTRA_ROWS, EXTRA_SHORT } from "./moreInsights";
import { CLIPS_LANES, CLIPS_METRICS, CLIPS_SIGNALS_START, CLIPS_HISTORY, BACKORDER_METRICS } from "@/a2/_shared/Drawer";

export interface Sig {
  n: number;
  source: string;
  text: string;
  market: string;
  marketAccent?: boolean;
  kind: "field" | "online";
  meta: string;
  key?: boolean;
}

export interface CardContent {
  cardTitle: string;
  meta: string;
  metrics: Metric[];
  lanes: Lane[];
  ticks: number[];
  start: number;
  end: number;
  pictureMeta: string;
  whyLabel: string;
  why: [boolean, string][];
  signals: Sig[];
  history: [string, string][];
  suggested: string[];
  draft: string;
  summary: string;
  franchise: string;
  isNew: boolean;
  /* Month of the chart ticks when not December. */
  month?: string;
}

const f = (n: number, source: string, text: string, market: string, meta: string, key = false): Sig => ({
  n, source, text, market, kind: meta.startsWith("Online") ? "online" : "field", meta, key,
});

const BACKORDER_EXTRA: Sig[] = [
  f(7, "Field rep, Italy", "A Rome endoscopy unit asked for our snare samples.", "Italy", "Field · 3 Dec"),
  f(8, "Field rep, Italy", "Buyers in Turin say Olympus gave no restock date.", "Italy", "Field · 4 Dec"),
  f(9, "Field rep, Italy", "A regional buyer confirmed the IT outage as the cause.", "Italy", "Field · 5 Dec"),
  f(10, "Field rep, Italy", "Two hospitals are splitting orders across suppliers.", "Italy", "Field · 7 Dec"),
  f(11, "Field rep, Spain", "A Valencia account asked about our forceps range.", "Spain", "Field · 6 Dec"),
  f(12, "Industry newsletter", "Reports Olympus order system disruption in Europe.", "EMEA", "Online · 5 Dec"),
  f(13, "French distributor site", "Biopsy forceps listed as delayed, no date given.", "France", "Online · 6 Dec"),
  f(14, "Olympus customer notice", "Updated notice keeps the January recovery date.", "EMEA", "Online · 7 Dec"),
];

export const CONTENT: Record<string, CardContent> = {
  "olympus-backorder": {
    cardTitle: "Olympus can't supply biopsy forceps and snares in Italy, Spain and France",
    meta: "First seen 2 Dec · last updated today, 07:40 · 14 signals from field teams and online research",
    metrics: BACKORDER_METRICS("Italy and Spain from the field, France from online sources"),
    lanes: BACKORDER_CHART_LANES,
    ticks: [2, 3, 4, 5, 6, 7], start: 2, end: 7,
    pictureMeta: "14 signals, 2 to 7 Dec",
    whyLabel: "Why it is strong:",
    why: [[true, "3 markets"], [true, "Field and online agree"], [true, "No conflicting signal"]],
    signals: [...BACKORDER_SIGNALS.map((s) => ({ ...s, kind: (s.meta.startsWith("Online") ? "online" : "field") as Sig["kind"], key: true })), ...BACKORDER_EXTRA],
    history: [["Today 07:40", "AI linked a 14th signal"], ["5 Dec", "AI raised strength to Strong"], ["2 Dec", "Insight created from a field signal"]],
    suggested: ["Marketing manager, Italy", "Marketing manager, Spain", "Marketing manager, France"],
    draft: "Olympus is short of biopsy forceps and snares in your market until January. Please check which accounts we can offer alternatives to this week.",
    summary: "Accounts are short of product now and are asking for alternatives. Offer ours this week.",
    franchise: "ETM",
    isNew: true,
  },
  "cook-eol": {
    cardTitle: "Cook Medical is ending a biliary stent range in Denmark",
    meta: "First seen 8 Dec · last updated yesterday · 7 signals from field teams and online research",
    metrics: [
      { label: "Urgency", value: "High", note: "Danish accounts choose a new supplier before March", tone: "high" },
      { label: "Strength", value: "Moderate", note: "3 field reports and 4 online sources agree", rings: true },
      { label: "Spread", value: "1 market", note: "Denmark, field and online" },
    ],
    lanes: [
      { label: "Denmark", sub: "3 field reports", kind: "field", days: [8.2, 9.4, 10.6] },
      { label: "Online", sub: "4 sources", kind: "online", days: [9.8, 10.1, 10.5, 11.2] },
    ],
    ticks: [8, 9, 10, 11, 12], start: 8, end: 12,
    pictureMeta: "7 signals, 8 to 11 Dec",
    whyLabel: "Why it is moderate:",
    why: [[false, "One market only"], [true, "Field and online agree"], [true, "No conflicting signal"]],
    signals: [
      f(1, "Field rep, Denmark", "A hospital buyer said Cook told them the biliary stent range is being withdrawn.", "Denmark", "Field · 8 Dec", true),
      f(2, "Cook Medical end-of-life notice", "The biliary stent range is listed as end of life.", "Denmark", "Online · 10 Dec", true),
      f(3, "Field rep, Denmark", "Two accounts asked when we can quote for biliary stents.", "Denmark", "Field · 9 Dec", true),
      f(4, "Danish tender portal", "A regional tender for biliary stents opens before March.", "Denmark", "Online · 10 Dec"),
      f(5, "Field rep, Denmark", "A Copenhagen unit is reviewing its stent supplier.", "Denmark", "Field · 11 Dec"),
      f(6, "Distributor site", "Cook biliary stents shown as available while stock lasts.", "Denmark", "Online · 10 Dec"),
      f(7, "Industry newsletter", "Mentions the Cook biliary stent end of life.", "Denmark", "Online · 11 Dec"),
    ],
    history: [["Yesterday", "AI linked the end-of-life notice"], ["10 Dec", "AI raised urgency to High"], ["8 Dec", "Insight created from a field signal"]],
    suggested: ["Marketing manager, Denmark"],
    draft: "Cook Medical is ending its biliary stent range in Denmark. Accounts need a new supplier by March. Please plan which accounts to approach first.",
    summary: "Danish accounts will need a new supplier by March. Plan which accounts to approach first.",
    franchise: "Biliary",
    isNew: true,
  },
  "microtech-evt": {
    cardTitle: "Micro-Tech launched an EVT system at ESGE, aimed at Endo-SPONGE",
    meta: "First seen 25 Nov · last updated 2 Dec · 12 signals from field teams and online research",
    metrics: [
      { label: "Urgency", value: "Medium", note: "Roll-out expected from January", tone: "medium" },
      { label: "Strength", value: "Moderate", note: "5 field reports and 7 online sources agree", rings: true },
      { label: "Spread", value: "3 markets", note: "Germany, the Netherlands and Spain" },
    ],
    lanes: [
      { label: "Germany", sub: "3 field reports", kind: "field", days: [25.5, 27.2, 29.1] },
      { label: "Netherlands", sub: "2 field reports", kind: "field", days: [26.4, 28.8] },
      { label: "Online", sub: "7 sources", kind: "online", days: [25.1, 25.6, 26.2, 27.5, 28.4, 29.6, 30.4] },
    ],
    ticks: [25, 26, 27, 28, 29, 30], start: 25, end: 30,
    pictureMeta: "12 signals, 25 to 30 Nov",
    whyLabel: "Why it is moderate:",
    why: [[true, "3 markets"], [true, "Field and online agree"], [false, "Roll-out dates not confirmed"]],
    signals: [
      f(1, "ESGE exhibition notes", "Micro-Tech showed an EVT system positioned against Endo-SPONGE.", "EMEA", "Online · 25 Nov", true),
      f(2, "Field rep, Germany", "A surgeon said Micro-Tech offered EVT demos from January.", "Germany", "Field · 25 Nov", true),
      f(3, "Field rep, Netherlands", "Two accounts were invited to an EVT workshop.", "Netherlands", "Field · 26 Nov", true),
      f(4, "Micro-Tech website", "New EVT product page published for Europe.", "EMEA", "Online · 26 Nov"),
      f(5, "Field rep, Germany", "A buyer asked us to compare our EVT offer.", "Germany", "Field · 27 Nov"),
      f(6, "Spanish distributor site", "Lists the EVT system as coming soon.", "Spain", "Online · 28 Nov"),
      f(7, "Field rep, Netherlands", "Micro-Tech is recruiting EVT specialists.", "Netherlands", "Field · 28 Nov"),
      f(8, "Field rep, Germany", "A Munich account received EVT brochures.", "Germany", "Field · 29 Nov"),
    ],
    history: [["2 Dec", "Sent in the 2 Dec digest by CI Lead"], ["28 Nov", "AI raised strength to Moderate"], ["25 Nov", "Insight created from an online source"]],
    suggested: ["Marketing manager, Germany", "Marketing manager, Netherlands", "Marketing manager, Spain"],
    draft: "Micro-Tech has launched an EVT system aimed at Endo-SPONGE. Expect roll-out in your market from January. Please check which accounts it may target.",
    summary: "Roll-out in Germany and the Netherlands is expected from January.",
    franchise: "ETM",
    isNew: false,
  },
  "microtech-clips": {
    cardTitle: "Micro-Tech is pushing a low-cost clip range in UK tenders",
    meta: "First seen 9 Dec · last updated today, 06:00 · 4 signals from field teams and online research",
    metrics: CLIPS_METRICS,
    lanes: CLIPS_LANES,
    ticks: [8, 9, 10, 11, 12], start: 8, end: 12,
    pictureMeta: "4 signals, 9 to 11 Dec",
    whyLabel: "Why it is moderate:",
    why: [[false, "One market only"], [true, "Field and online agree"], [true, "No conflicting signal"]],
    signals: [
      ...CLIPS_SIGNALS_START.map((s) => f(s.n, s.source, String(s.text), "UK", s.meta, true)),
      f(3, "Field rep, UK South", "__CLIPS3__", "UK", "Field · 11 Dec", true),
      f(4, "Field rep, UK North", "A buyer said the Micro-Tech clips are being offered across the full range.", "UK", "Field · 11 Dec"),
    ],
    history: CLIPS_HISTORY,
    suggested: ["Marketing manager, UK"],
    draft: "Micro-Tech is offering a low-cost clip range in current UK tenders. Please check which of our tenders are open this quarter.",
    summary: "Clip tenders open this quarter in the UK. Check which accounts are exposed.",
    franchise: "ETM",
    isNew: false,
  },
  "olympus-duodenoscope": {
    cardTitle: "Olympus duodenoscope users report image drop-out in the Netherlands",
    meta: "First seen 10 Dec · last updated today, 06:00 · 5 signals from field teams",
    metrics: [
      { label: "Urgency", value: "Medium", note: "Complaints are recent and still coming in", tone: "medium" },
      { label: "Strength", value: "Weak", note: "Field reports only · no online confirmation", rings: true },
      { label: "Spread", value: "1 market", note: "Netherlands, field only" },
    ],
    lanes: [{ label: "Netherlands", sub: "5 field reports", kind: "field", days: [10.1, 10.6, 11.2, 11.8, 12.4] }],
    ticks: [10, 11, 12, 13], start: 10, end: 13,
    pictureMeta: "5 signals, 10 to 12 Dec",
    whyLabel: "Why it is weak:",
    why: [[false, "One market only"], [false, "No online source yet"], [true, "No conflicting signal"]],
    signals: [
      f(1, "Field rep, Netherlands", "An endoscopy nurse described image drop-out during ERCP.", "Netherlands", "Field · 10 Dec", true),
      f(2, "Field rep, Netherlands", "A second hospital reported the same issue.", "Netherlands", "Field · 10 Dec", true),
      f(3, "Field rep, Netherlands", "A biomedical engineer said a scope was sent for repair.", "Netherlands", "Field · 11 Dec", true),
      f(4, "Field rep, Netherlands", "A buyer asked if our duodenoscope has the same issue.", "Netherlands", "Field · 11 Dec"),
      f(5, "Field rep, Netherlands", "A physician said the issue appeared after a software update.", "Netherlands", "Field · 12 Dec"),
    ],
    history: [["Today 06:00", "AI linked a 5th signal"], ["10 Dec", "Insight created from a field signal"]],
    suggested: ["Marketing manager, Netherlands"],
    draft: "Users of an Olympus duodenoscope in the Netherlands report image drop-out. Please do not raise it with customers, but note any further reports.",
    summary: "Field reports only so far. Watch for more reports before acting.",
    franchise: "Imaging",
    isNew: true,
  },
  "steris-510k": {
    cardTitle: "STERIS filed a 510(k) for a new snare range",
    meta: "First seen 1 Dec · last updated 6 Dec · 7 signals from online research",
    metrics: [
      { label: "Urgency", value: "Low", note: "No EMEA impact yet" },
      { label: "Strength", value: "Strong", note: "Regulatory filing confirmed online", rings: true },
      { label: "Spread", value: "Global", note: "Online sources only" },
    ],
    lanes: [{ label: "Online", sub: "7 sources", kind: "online", days: [1.2, 1.8, 2.5, 3.4, 4.1, 5.2, 6.0] }],
    ticks: [1, 2, 3, 4, 5, 6], start: 1, end: 6,
    pictureMeta: "7 signals, 1 to 6 Dec",
    whyLabel: "Why it is strong:",
    why: [[true, "Regulatory filing"], [true, "Sources agree"], [true, "No conflicting signal"]],
    signals: [
      f(1, "FDA 510(k) database", "STERIS submission for a new snare range listed.", "Global", "Online · 1 Dec", true),
      f(2, "STERIS investor update", "Mentions an expanded endoscopy accessory range.", "Global", "Online · 2 Dec", true),
      f(3, "Industry newsletter", "Reports the STERIS snare 510(k) filing.", "Global", "Online · 3 Dec", true),
      f(4, "Regulatory tracker", "Snare range listed as under review.", "Global", "Online · 4 Dec"),
      f(5, "STERIS website", "New snare page marked as not available in Europe.", "Global", "Online · 5 Dec"),
      f(6, "Industry newsletter", "Expects a European launch in 2027 at the earliest.", "Global", "Online · 6 Dec"),
      f(7, "Conference agenda", "STERIS lists a snare session for next year.", "Global", "Online · 6 Dec"),
    ],
    history: [["6 Dec", "AI linked a 7th signal"], ["3 Dec", "AI raised strength to Strong"], ["1 Dec", "Insight created from an online source"]],
    suggested: ["Franchise lead, ETM"],
    draft: "STERIS has filed a 510(k) for a new snare range. No EMEA impact yet; Europe is expected in 2027 at the earliest.",
    summary: "No EMEA impact yet. Expected in Europe in 2027 at the earliest.",
    franchise: "Company level",
    isNew: false,
  },
  ...EXTRA_CONTENT,
};

export const SHORT: Record<string, string> = {
  "olympus-backorder": "Olympus backorder",
  "cook-eol": "Cook Medical",
  "microtech-evt": "Micro-Tech EVT",
  "microtech-clips": "Micro-Tech clips",
  "olympus-duodenoscope": "Olympus duodenoscope",
  "steris-510k": "STERIS",
  ...EXTRA_SHORT,
};

export const WHY_NOW: Record<string, string> = {
  "olympus-backorder":
    "A third market reported it today, and accounts are short of stock this week. Offer our forceps and snares before Olympus recovers in January.",
  "cook-eol": "The end-of-life notice was published yesterday. Danish accounts choose a new supplier before March.",
};

export const MARKETS: [string, string][] = [
  ["IT", "Italy"], ["ES", "Spain"], ["FR", "France"], ["DK", "Denmark"], ["DE", "Germany"], ["NL", "Netherlands"], ["UK", "United Kingdom"],
];

/* All insight rows in priority order: the original six with the extra ones slotted in. */
export const ALL_ROWS: InsightRowData[] = INSIGHTS.flatMap(function withExtras(r): InsightRowData[] {
  const after = EXTRA_ROWS.filter((x) => EXTRA_AFTER[x.id] === r.id);
  return [r, ...after.flatMap(withExtras)];
});
export const ORDER = ALL_ROWS.map((i) => i.id);
export type { InsightRowData };
