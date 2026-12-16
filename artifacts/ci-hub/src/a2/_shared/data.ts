export type Urgency = "High" | "Medium" | "Low";
export type Strength = "Strong" | "Moderate" | "Weak";

export interface InsightRowData {
  id: string;
  group: "week" | "watching";
  competitor: string;
  title: string;
  category: string;
  markets: string;
  urgency: Urgency;
  strength: Strength;
  signalsText: string;
  tag?: "Sent" | "Pricing mention";
  held?: boolean;
  actionLabel: "View" | "Review";
}

export const INSIGHTS: InsightRowData[] = [
  {
    id: "olympus-backorder",
    group: "week",
    competitor: "Olympus",
    title: "backorder on biopsy forceps and snares after an IT outage",
    category: "Supply & availability",
    markets: "IT, ES, FR",
    urgency: "High",
    strength: "Strong",
    signalsText: "14 signals · 9 field · 5 online",
    actionLabel: "View",
  },
  {
    id: "cook-eol",
    group: "week",
    competitor: "Cook Medical",
    title: "biliary stent range reaches end of life",
    category: "End of life",
    markets: "DK",
    urgency: "High",
    strength: "Moderate",
    signalsText: "7 signals · 3 field · 4 online",
    actionLabel: "View",
  },
  {
    id: "microtech-evt",
    group: "watching",
    competitor: "Micro-Tech",
    title: "EVT system launched at ESGE, aimed at Endo-SPONGE",
    category: "Product launch",
    markets: "DE, NL, ES",
    urgency: "Medium",
    strength: "Moderate",
    signalsText: "12 signals · 5 field · 7 online",
    tag: "Sent",
    actionLabel: "View",
  },
  {
    id: "microtech-clips",
    group: "watching",
    competitor: "Micro-Tech",
    title: "low-cost clip range pushed in UK tenders",
    category: "Tender activity",
    markets: "UK",
    urgency: "Medium",
    strength: "Weak",
    signalsText: "1 signal · 1 field",
    tag: "Pricing mention",
    held: true,
    actionLabel: "Review",
  },
  {
    id: "olympus-duodenoscope",
    group: "watching",
    competitor: "Olympus",
    title: "image drop-out complaints on a duodenoscope",
    category: "Quality complaint",
    markets: "NL",
    urgency: "Medium",
    strength: "Weak",
    signalsText: "5 signals · 5 field",
    actionLabel: "View",
  },
  {
    id: "steris-510k",
    group: "watching",
    competitor: "STERIS",
    title: "510(k) submitted for a new snare range",
    category: "Regulatory",
    markets: "Global",
    urgency: "Low",
    strength: "Strong",
    signalsText: "7 signals · 7 online",
    actionLabel: "View",
  },
];

export interface CardSignal {
  n: number;
  source: string;
  text: string;
  market: string;
  marketAccent?: boolean;
  meta: string;
}

export const BACKORDER_SIGNALS: CardSignal[] = [
  {
    n: 1,
    source: "Field rep, Italy",
    text: "A hospital buyer said Olympus can't deliver snares until January.",
    market: "Italy",
    meta: "Field · 2 Dec",
  },
  {
    n: 2,
    source: "Field rep, Italy",
    text: "Three accounts in Lombardy are rationing biopsy forceps.",
    market: "Italy",
    meta: "Field · 3 Dec",
  },
  {
    n: 3,
    source: "Field rep, Spain",
    text: "Two accounts asked us for alternative biopsy forceps this week.",
    market: "Spain",
    meta: "Field · 4 Dec",
  },
  {
    n: 4,
    source: "Olympus customer notice",
    text: "Biopsy forceps and snares are listed as delayed in EMEA.",
    market: "EMEA",
    meta: "Online · 5 Dec",
  },
  {
    n: 5,
    source: "French distributor site",
    text: "Olympus snares are shown as out of stock until mid-January.",
    market: "France",
    marketAccent: true,
    meta: "Online · 6 Dec",
  },
  {
    n: 6,
    source: "Field rep, Spain",
    text: "A Madrid hospital moved its snare order to another supplier.",
    market: "Spain",
    meta: "Field · 6 Dec",
  },
];

export const BACKORDER_CHART_LANES = [
  {
    label: "Italy",
    sub: "6 field reports",
    kind: "field" as const,
    days: [2.0, 2.4, 3.3, 4.6, 5.8, 7.0],
  },
  {
    label: "Spain",
    sub: "3 field reports",
    kind: "field" as const,
    days: [4.0, 4.5, 6.2],
  },
  {
    label: "France",
    sub: "2 online sources",
    kind: "online" as const,
    days: [6.0, 6.8],
  },
  {
    label: "EMEA-wide",
    sub: "3 online sources",
    kind: "online" as const,
    days: [5.0, 5.4, 7.0],
  },
];
