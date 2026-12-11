// Wording and data come from the original wireframes (1 · Insights Library: landing).
// Values marked DUMMY were added because the signal picture needs them and the
// wireframes do not hold them: the day each signal arrived, whether it is a field
// report or an online source, and the per-insight signal counts.

export type Urgency = "High" | "Medium" | "Low";
export type Strength = "Strong" | "Moderate" | "Weak";

export interface Insight {
  id: string;
  competitor: string;
  title: string; // wording after "Competitor:" in the wireframe
  urgency: Urgency;
  strength: Strength;
  category: string;
  markets: string;
  pricingMention?: boolean;
  group: "this-week" | "keep-watching";
  // DUMMY: counts of linked signals
  field: number;
  online: number;
}

export const insights: Insight[] = [
  { id: "olympus-backorder", competitor: "Olympus", title: "backorder on biopsy forceps and snares after an IT outage", urgency: "High", strength: "Strong", category: "Supply & availability", markets: "IT, ES, FR", group: "this-week", field: 9, online: 5 },
  { id: "cook-stents", competitor: "Cook Medical", title: "biliary stent range reaches end of life", urgency: "High", strength: "Moderate", category: "End of life", markets: "DK", group: "this-week", field: 3, online: 4 },
  { id: "microtech-evt", competitor: "Micro-Tech", title: "EVT system launched at ESGE, aimed at Endo-SPONGE", urgency: "Medium", strength: "Moderate", category: "Product launch", markets: "EMEA, DE, NL, ES", group: "this-week", field: 5, online: 7 },
  { id: "microtech-clips", competitor: "Micro-Tech", title: "low-cost clip range pushed in UK tenders", urgency: "Medium", strength: "Weak", category: "Tender activity", markets: "UK", pricingMention: true, group: "this-week", field: 3, online: 1 },
  { id: "olympus-duodenoscope", competitor: "Olympus", title: "image drop-out complaints on a duodenoscope", urgency: "Medium", strength: "Weak", category: "Quality complaint", markets: "NL", group: "this-week", field: 5, online: 0 },
  { id: "steris-510k", competitor: "STERIS", title: "510(k) submitted for a new snare range", urgency: "Low", strength: "Strong", category: "Regulatory", markets: "Global", group: "keep-watching", field: 0, online: 6 },
];

export const strengthLevel: Record<Strength, number> = { Strong: 3, Moderate: 2, Weak: 1 };
export const urgencyLevel: Record<Urgency, number> = { High: 3, Medium: 2, Low: 1 };

export const week = {
  label: "week of 1 December",
  days: ["Mon 1", "Tue 2", "Wed 3", "Thu 4", "Fri 5", "Sat 6", "Sun 7"],
  signals: 46,
  field: 24, // DUMMY split
  online: 22, // DUMMY split
  insights: 6,
  alerts: 2,
  newCount: 3,
  sent: 1,
  lastDigest: "2 Dec",
};

// DUMMY: every signal of the week, positioned in a 400 x 600 picture.
// x is the day it arrived (Mon 46 ... Sun 322), y sits level with its insight
// with a small spread. "to" lists the insight rows it links to (index into insights).
export interface Signal { x: number; y: number; kind: "field" | "online"; to: number[] }

const f = (x: number, y: number, to: number): Signal => ({ x, y, kind: "field", to: [to] });
const o = (x: number, y: number, to: number): Signal => ({ x, y, kind: "online", to: [to] });

export const signals: Signal[] = [
  // Olympus backorder: 9 field, 4 online (+1 shared online)
  f(287, 111, 0), f(275, 111, 0), f(175, 81, 0), f(331, 48, 0), f(219, 83, 0), f(95, 71, 0), f(281, 90, 0), f(188, 109, 0), f(125, 53, 0),
  o(187, 104, 0), o(228, 110, 0), o(314, 62, 0), o(97, 76, 0),
  // Cook Medical: 3 field, 3 online (+1 shared online)
  f(227, 173, 1), f(144, 152, 1), f(184, 127, 1),
  o(330, 159, 1), o(227, 208, 1), o(83, 206, 1),
  // Micro-Tech EVT: 4 field, 7 online (+1 shared field)
  f(45, 298, 2), f(182, 262, 2), f(146, 236, 2), f(86, 213, 2),
  o(192, 222, 2), o(144, 213, 2), o(239, 228, 2), o(221, 257, 2), o(330, 249, 2), o(172, 249, 2), o(123, 288, 2),
  // Micro-Tech clips: 2 field, 1 online (+1 shared field)
  f(224, 378, 3), f(129, 388, 3), o(234, 309, 3),
  // Olympus duodenoscope: 5 field
  f(83, 411, 4), f(225, 414, 4), f(79, 406, 4), f(268, 441, 4), f(188, 399, 4),
  // STERIS: 6 online
  o(230, 563, 5), o(174, 526, 5), o(148, 534, 5), o(128, 567, 5), o(221, 578, 5), o(233, 549, 5),
  // Signals that support two insights
  { x: 190, y: 124, kind: "online", to: [0, 1] },
  { x: 144, y: 300, kind: "field", to: [2, 3] },
];

// Node y positions match the row centres in the list (36px header, 88px rows,
// 36px "Keep watching" header).
export const nodeY = [80, 168, 256, 344, 432, 556];
