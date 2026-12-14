// Insight card content. Wording comes from the original wireframes
// (2 · Insight card and 2a · Insight card held for review). Values marked DUMMY
// were added because the reference layout needs them and the wireframes do not hold them.

import type { Strength } from "./data";

export type Said = "Customer said" | "Second-hand" | "Published";

export interface LogSignal {
  n: number; // reference number, shared by the brief, the picture and the log
  kind: "field" | "online";
  source: string;
  from: string;
  text: string;
  highlight?: string; // a phrase to mark, e.g. a quoted price
  channel: string;
  said: Said;
  day: number; // day of December
  lane: string; // market lane in "How the picture formed"
  cited?: boolean;
  also?: string;
  pricing?: boolean;
}

export interface Stat { label: string; value: string; note: string; tone?: "urg" | "med"; meter?: number }

export interface CardData {
  position: string;
  selectedRow: number;
  tags: { label: string; kind?: "new" | "hold" }[];
  title: string;
  meta: string;
  held?: { title: string; text: string };
  stats: Stat[];
  strength: Strength;
  urgent: boolean;
  soWhat: [string, number[]][];
  notKnown: { text: string; reps: string };
  picture: { lanes: string[]; start: number; end: number; ticks: number[]; nodeNote: string; emptyLane?: string };
  signals: LogSignal[];
  history: [string, string][];
  recipients?: string[];
  onHold?: string;
  suggestion?: { title: string; before: string; removed: string; after: string; added: string };
}

const F = (n: number, day: number, lane: string, from: string, text: string, channel: string, said: Said, extra: Partial<LogSignal> = {}): LogSignal =>
  ({ n, kind: "field", source: "Field app", from, text, channel, said, day, lane, ...extra });
const O = (n: number, day: number, from: string, text: string, channel: string, extra: Partial<LogSignal> = {}): LogSignal =>
  ({ n, kind: "online", source: "Online research", from, text, channel, said: "Published", day, lane: "Online", ...extra });

export const backorderCard: CardData = {
  position: "Insight 1 of 6", // DUMMY wording from the reference
  selectedRow: 0,
  tags: [{ label: "Backorder" }, { label: "ETM · Biopsy, snares" }, { label: "Local · IT, ES, FR" }, { label: "New", kind: "new" }],
  title: "Olympus can't supply biopsy forceps and snares in Italy, Spain and France",
  // DUMMY: the wireframe says 3 signals; the paged log needs the 14 shown in the library
  meta: "First seen 2 Dec · last updated today, 07:40 · 14 signals from field teams and online research",
  stats: [
    { label: "Urgency", value: "High", note: "Accounts are short of product today", tone: "urg" },
    { label: "Strength", value: "Strong", note: "Field and online agree · no conflicts", meter: 3 },
    { label: "Spread", value: "3 markets", note: "Italy and Spain from the field, France from the supply notice" },
  ],
  strength: "Strong",
  urgent: true,
  soWhat: [
    ["Olympus accounts in three markets need product now.", [1, 2, 3]],
    ["Offer our biopsy forceps and snares this week, and check our own stock before we commit.", []],
  ],
  // DUMMY: taken from the reference, the wireframe has no "Not known yet"
  notKnown: { text: "How long the outage will last, and whether Germany is affected.", reps: "6 reps cover these accounts" },
  picture: { lanes: ["Italy", "Spain", "Online"], start: 1, end: 7, ticks: [1, 3, 5, 7], nodeNote: "Last linked today, 07:40" },
  signals: [
    // 1 to 3 are the wireframe's three signals, word for word
    F(1, 2, "Italy", "Field rep, Italy", "A hospital buyer said Olympus can't deliver snares until January.", "Customer meeting", "Customer said", { cited: true }),
    F(2, 4, "Spain", "Field rep, Spain", "Two accounts asked us for alternative biopsy forceps this week.", "Customer meeting", "Customer said", { cited: true }),
    O(3, 5, "Found by AI", "A customer supply notice lists biopsy forceps and snares as delayed in EMEA.", "Olympus customer notice", { cited: true }),
    // DUMMY: 4 to 14
    O(4, 2, "Found by AI", "A trade newsletter reports an IT outage at Olympus's European distribution centre.", "Trade newsletter"),
    F(5, 3, "Italy", "Field rep, Italy", "An endoscopy unit has two weeks of forceps left and asked whether we can cover January.", "Hospital visit", "Customer said"),
    F(6, 4, "Spain", "Field rep, Spain", "Procurement asked for a quote on an alternative snare for three sites.", "Customer meeting", "Customer said"),
    O(7, 4, "Found by AI", "A distributor confirms no Olympus deliveries in France before January.", "Distributor notice"),
    O(8, 4, "Found by AI", "A distributor bulletin lists Olympus forceps and Cook biliary stents as unavailable.", "Distributor bulletin", { also: "Also linked to the Cook Medical insight" }),
    F(9, 5, "Spain", "Field rep, Spain", "A theatre manager says the Olympus rep could not give a delivery date.", "Phone call", "Second-hand"),
    F(10, 6, "Italy", "Field rep, Italy", "Two hospitals are keeping snares for urgent cases only.", "Customer meeting", "Customer said"),
    F(11, 6, "Italy", "Field rep, Italy", "An Olympus rep told a buyer the backlog could last into February.", "Customer meeting", "Second-hand"),
    F(12, 6, "Spain", "Field rep, Spain", "A regional buyer asked about our snare stock for the first quarter.", "Phone call", "Customer said"),
    F(13, 7, "Italy", "Field rep, Italy", "A gastro unit has moved one list to reusable forceps until supply returns.", "Hospital visit", "Customer said"),
    O(14, 7, "Found by AI", "The Olympus service page says shipments will restart as soon as possible, with no date.", "Olympus service page"),
  ],
  history: [
    ["Today 07:40", "AI linked a 14th signal"], // DUMMY: the wireframe says "a 3rd signal"
    ["5 Dec", "AI raised strength to Strong"],
    ["2 Dec", "Insight created from a field signal"],
  ],
  recipients: ["Marketing manager, Italy", "Marketing manager, Spain", "Marketing manager, France"],
};

export const clipsCard: CardData = {
  position: "Insight 4 of 6", // DUMMY wording from the reference
  selectedRow: 3,
  tags: [{ label: "Tender activity" }, { label: "Micro-Tech" }, { label: "Local · UK" }, { label: "Pricing mention", kind: "hold" }],
  title: "Micro-Tech is pushing a low-cost clip range in UK tenders",
  meta: "First seen 9 Dec · last updated today, 06:00 · 1 signal from a field team",
  held: { title: "Held for review: pricing mention", text: "One signal quotes a competitor's tender price. Review it before this insight can be sent." },
  stats: [
    { label: "Urgency", value: "Medium", note: "Tenders are open this quarter", tone: "med" },
    { label: "Strength", value: "Weak", note: "One field signal · not confirmed online", meter: 1 },
    { label: "Spread", value: "1 market", note: "United Kingdom, from the field" },
  ],
  strength: "Weak",
  urgent: false,
  soWhat: [
    ["Micro-Tech is competing on price for clips in UK tenders.", [1]],
    ["One source so far, so treat it as an early signal and watch for more.", []],
  ],
  // DUMMY: the wireframe has no "Not known yet"
  notKnown: { text: "Whether other UK tenders saw the same clip range, and when they close.", reps: "3 reps cover these tenders" },
  picture: { lanes: ["UK", "Online"], start: 3, end: 9, ticks: [3, 5, 7, 9], nodeNote: "Linked today, 06:00", emptyLane: "Not confirmed online" },
  signals: [
    F(1, 9, "UK", "Field rep, UK", "A procurement lead said Micro-Tech's clip bid came in at about [PRICE] per unit in the latest tender.", "Customer meeting", "Customer said", { cited: true, pricing: true, highlight: "came in at about [PRICE] per unit" }),
  ],
  history: [
    ["Today 06:00", "AI flagged a pricing mention"],
    ["9 Dec", "Insight created from a field signal"],
  ],
  onHold: "Sending is on hold until the pricing mention is reviewed.",
  suggestion: {
    title: "Suggested wording without the price",
    before: "A procurement lead said Micro-Tech's clip bid ",
    removed: "came in at about [PRICE] per unit",
    after: " in the latest tender.",
    added: "was priced lower than ours",
  },
};
