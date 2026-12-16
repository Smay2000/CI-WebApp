import type { InsightRowData } from "@/a2/_shared/data";
import type { CardContent, Sig } from "./content";

/* Extra new insights for this week, so the New page has a fuller list. Demo data only. */

const f = (n: number, source: string, text: string, market: string, meta: string, key = false): Sig => ({
  n, source, text, market, kind: meta.startsWith("Online") ? "online" : "field", meta, key,
});

export const EXTRA_ROWS: InsightRowData[] = [
  {
    id: "fujifilm-tender", group: "week", competitor: "Fujifilm", title: "won a Catalonia tender for endoscopy towers",
    category: "Tender activity", markets: "ES", urgency: "High", strength: "Strong",
    signalsText: "8 signals · 5 field · 3 online", actionLabel: "View",
  },
  {
    id: "boston-cholangio", group: "week", competitor: "Boston Scientific", title: "offers free trials of a single-use cholangioscope",
    category: "Account offer", markets: "DE, NL", urgency: "Medium", strength: "Moderate",
    signalsText: "6 signals · 4 field · 2 online", actionLabel: "View",
  },
  {
    id: "ambu-duodeno", group: "week", competitor: "Ambu", title: "launched a single-use duodenoscope in France",
    category: "Product launch", markets: "FR", urgency: "Medium", strength: "Moderate",
    signalsText: "5 signals · 2 field · 3 online", actionLabel: "View",
  },
  {
    id: "pentax-service", group: "watching", competitor: "Pentax Medical", title: "promises faster scope repairs to UK hospitals",
    category: "Service offer", markets: "UK", urgency: "Low", strength: "Weak",
    signalsText: "3 signals · 3 field", actionLabel: "View",
  },
];

export const EXTRA_CONTENT: Record<string, CardContent> = {
  "fujifilm-tender": {
    cardTitle: "Fujifilm won a Catalonia regional tender for endoscopy towers",
    meta: "First seen 9 Dec · last updated today, 08:15 · 8 signals from field teams and online research",
    metrics: [
      { label: "Urgency", value: "High", note: "Accessory contracts follow within weeks", tone: "high" },
      { label: "Strength", value: "Strong", note: "Tender award published and confirmed by the field", rings: true },
      { label: "Spread", value: "1 market", note: "Spain, field and online" },
    ],
    lanes: [
      { label: "Spain", sub: "5 field reports", kind: "field", days: [9.2, 9.8, 10.6, 11.4, 12.3] },
      { label: "Online", sub: "3 sources", kind: "online", days: [10.2, 10.9, 12.1] },
    ],
    ticks: [9, 10, 11, 12, 13], start: 9, end: 13,
    pictureMeta: "8 signals, 9 to 12 Dec",
    whyLabel: "Why it is strong:",
    why: [[true, "Tender award published"], [true, "Field and online agree"], [true, "No conflicting signal"]],
    signals: [
      f(1, "Field rep, Spain", "A Barcelona buyer said Fujifilm won the regional tower tender.", "Spain", "Field · 9 Dec", true),
      f(2, "Catalan tender portal", "Award notice lists Fujifilm for endoscopy towers in 14 hospitals.", "Spain", "Online · 10 Dec", true),
      f(3, "Field rep, Spain", "Two accounts expect accessory contracts to follow the towers.", "Spain", "Field · 10 Dec", true),
      f(4, "Field rep, Spain", "A Girona unit asked whether our accessories fit Fujifilm towers.", "Spain", "Field · 11 Dec"),
      f(5, "Industry newsletter", "Reports the Catalonia award as Fujifilm's largest in Spain this year.", "Spain", "Online · 11 Dec"),
      f(6, "Field rep, Spain", "Installation is planned for February.", "Spain", "Field · 11 Dec"),
      f(7, "Fujifilm Spain news page", "Announces the Catalonia contract.", "Spain", "Online · 12 Dec"),
      f(8, "Field rep, Spain", "A Tarragona buyer is reviewing accessory suppliers now.", "Spain", "Field · 12 Dec"),
    ],
    history: [["Today 08:15", "AI linked an 8th signal"], ["10 Dec", "AI raised strength to Strong"], ["9 Dec", "Insight created from a field signal"]],
    suggested: ["Marketing manager, Spain"],
    draft: "Fujifilm won the Catalonia tender for endoscopy towers. Accessory contracts follow within weeks, so please contact the 14 hospitals about our accessory range now.",
    summary: "Accessory contracts follow the towers. Contact the 14 hospitals before they choose suppliers.",
    franchise: "Imaging",
    isNew: true,
  },
  "boston-cholangio": {
    cardTitle: "Boston Scientific offers free trials of a single-use cholangioscope in Germany and the Netherlands",
    meta: "First seen 8 Dec · last updated yesterday · 6 signals from field teams and online research",
    metrics: [
      { label: "Urgency", value: "Medium", note: "Trials run until the end of January", tone: "medium" },
      { label: "Strength", value: "Moderate", note: "Field reports in 2 markets, one online source", rings: true },
      { label: "Spread", value: "2 markets", note: "Germany and the Netherlands from the field" },
    ],
    lanes: [
      { label: "Germany", sub: "3 field reports", kind: "field", days: [8.3, 9.5, 11.2] },
      { label: "Netherlands", sub: "1 field report", kind: "field", days: [10.4] },
      { label: "Online", sub: "2 sources", kind: "online", days: [9.1, 11.6] },
    ],
    ticks: [8, 9, 10, 11, 12], start: 8, end: 12,
    pictureMeta: "6 signals, 8 to 11 Dec",
    whyLabel: "Why it is moderate:",
    why: [[true, "2 markets"], [true, "Field and online agree"], [false, "Trial terms not confirmed"]],
    signals: [
      f(1, "Field rep, Germany", "A Munich unit received a free cholangioscope trial offer.", "Germany", "Field · 8 Dec", true),
      f(2, "Boston Scientific Germany site", "Promotes a trial programme for its single-use cholangioscope.", "Germany", "Online · 9 Dec", true),
      f(3, "Field rep, Germany", "A Hamburg physician has started a trial.", "Germany", "Field · 9 Dec", true),
      f(4, "Field rep, Netherlands", "An Utrecht hospital was offered the same trial.", "Netherlands", "Field · 10 Dec"),
      f(5, "Field rep, Germany", "The trial runs until the end of January.", "Germany", "Field · 11 Dec"),
      f(6, "Industry newsletter", "Mentions the trial programme in Northern Europe.", "EMEA", "Online · 11 Dec"),
    ],
    history: [["Yesterday", "AI linked a 6th signal"], ["8 Dec", "Insight created from a field signal"]],
    suggested: ["Marketing manager, Germany", "Marketing manager, Netherlands"],
    draft: "Boston Scientific is offering free trials of its single-use cholangioscope in Germany and the Netherlands until the end of January. Please check which of your accounts have been approached.",
    summary: "Accounts trialling it may switch in February. Find out which have been approached.",
    franchise: "Biliary",
    isNew: true,
  },
  "ambu-duodeno": {
    cardTitle: "Ambu launched a single-use duodenoscope in France",
    meta: "First seen 10 Dec · last updated today, 07:10 · 5 signals from field teams and online research",
    metrics: [
      { label: "Urgency", value: "Medium", note: "First hospital evaluations start in January", tone: "medium" },
      { label: "Strength", value: "Moderate", note: "Launch confirmed online, 2 field reports", rings: true },
      { label: "Spread", value: "1 market", note: "France, field and online" },
    ],
    lanes: [
      { label: "France", sub: "2 field reports", kind: "field", days: [10.6, 12.2] },
      { label: "Online", sub: "3 sources", kind: "online", days: [10.1, 10.8, 11.5] },
    ],
    ticks: [10, 11, 12, 13], start: 10, end: 13,
    pictureMeta: "5 signals, 10 to 12 Dec",
    whyLabel: "Why it is moderate:",
    why: [[false, "One market only"], [true, "Field and online agree"], [true, "No conflicting signal"]],
    signals: [
      f(1, "Ambu press release", "Announces the French launch of its single-use duodenoscope.", "France", "Online · 10 Dec", true),
      f(2, "Field rep, France", "A Lyon unit was invited to an Ambu product demo.", "France", "Field · 10 Dec", true),
      f(3, "Industry newsletter", "Covers the launch and lists the first reference sites.", "France", "Online · 10 Dec", true),
      f(4, "Ambu France website", "Product page now live with an evaluation request form.", "France", "Online · 11 Dec"),
      f(5, "Field rep, France", "A Paris hospital plans an evaluation in January.", "France", "Field · 12 Dec"),
    ],
    history: [["Today 07:10", "AI linked a 5th signal"], ["10 Dec", "Insight created from an online source"]],
    suggested: ["Marketing manager, France", "Franchise lead, Single-use scopes"],
    draft: "Ambu has launched a single-use duodenoscope in France, with hospital evaluations starting in January. Please share any demo or evaluation invitations you hear about.",
    summary: "Evaluations start in January. Track which accounts take part.",
    franchise: "Single-use scopes",
    isNew: true,
  },
  "pentax-service": {
    cardTitle: "Pentax Medical promises faster scope repairs to UK hospitals",
    meta: "First seen 11 Dec · last updated today, 06:30 · 3 signals from field teams",
    metrics: [
      { label: "Urgency", value: "Low", note: "Service contracts renew in the spring" },
      { label: "Strength", value: "Weak", note: "Field reports only · no online confirmation", rings: true },
      { label: "Spread", value: "1 market", note: "United Kingdom, field only" },
    ],
    lanes: [{ label: "United Kingdom", sub: "3 field reports", kind: "field", days: [11.2, 11.9, 12.6] }],
    ticks: [11, 12, 13], start: 11, end: 13,
    pictureMeta: "3 signals, 11 to 12 Dec",
    whyLabel: "Why it is weak:",
    why: [[false, "One market only"], [false, "No online source yet"], [true, "No conflicting signal"]],
    signals: [
      f(1, "Field rep, UK", "A Leeds biomedical engineer said Pentax offered a 48-hour repair promise.", "United Kingdom", "Field · 11 Dec", true),
      f(2, "Field rep, UK", "A Bristol unit received the same offer.", "United Kingdom", "Field · 11 Dec", true),
      f(3, "Field rep, UK", "A buyer asked whether we can match the repair time.", "United Kingdom", "Field · 12 Dec", true),
    ],
    history: [["Today 06:30", "AI linked a 3rd signal"], ["11 Dec", "Insight created from a field signal"]],
    suggested: ["Marketing manager, United Kingdom"],
    draft: "Pentax Medical is offering UK hospitals a faster scope repair promise. Please note any accounts that mention it before service contracts renew.",
    summary: "Field reports only so far. Note accounts that mention it before spring renewals.",
    franchise: "Imaging",
    isNew: true,
  },
};

export const EXTRA_SHORT: Record<string, string> = {
  "fujifilm-tender": "Fujifilm tender",
  "boston-cholangio": "Boston Scientific trials",
  "ambu-duodeno": "Ambu duodenoscope",
  "pentax-service": "Pentax repairs",
};

export const EXTRA_LIST_TEXT: Record<string, [string, string]> = {
  "fujifilm-tender": ["Fujifilm Catalonia tender", "Endoscopy towers in 14 hospitals"],
  "boston-cholangio": ["Boston Scientific trials", "Free single-use cholangioscope trials"],
  "ambu-duodeno": ["Ambu duodenoscope launch", "Single-use duodenoscope in France"],
  "pentax-service": ["Pentax repair promise", "Faster scope repairs in the UK"],
};

export const EXTRA_BULLETS: Record<string, string> = {
  "fujifilm-tender": "Fujifilm won the Catalonia tender for endoscopy towers. Accessory contracts in 14 hospitals follow within weeks.",
  "boston-cholangio": "Boston Scientific is running free single-use cholangioscope trials in Germany and the Netherlands until the end of January.",
  "ambu-duodeno": "Ambu has launched a single-use duodenoscope in France. Hospital evaluations start in January.",
  "pentax-service": "Pentax Medical is promising UK hospitals faster scope repairs ahead of spring service renewals.",
};

/* Where each extra insight sits in the priority order: after this existing insight. */
export const EXTRA_AFTER: Record<string, string> = {
  "fujifilm-tender": "cook-eol",
  "boston-cholangio": "fujifilm-tender",
  "ambu-duodeno": "boston-cholangio",
  "pentax-service": "olympus-duodenoscope",
};

/* Older insights (not new this week) that only show under All insights. */
type Older = {
  id: string; competitor: string; title: string; category: string; markets: string; urgency: InsightRowData["urgency"]; strength: InsightRowData["strength"];
  sent?: boolean; cardTitle: string; firstSeen: string; updated: string; franchise: string; summary: string; draft: string; short: string; list: [string, string];
  notes: [string, string, string]; spread: [string, string]; lanes: CardContent["lanes"]; ticks: number[]; why: [boolean, string][]; sigs: Sig[]; suggested: string[];
};
const OLDER: Older[] = [
  {
    id: "olympus-ercp-bundle", competitor: "Olympus", title: "bundles ERCP accessories with scope service contracts", category: "Account offer", markets: "DE, AT",
    urgency: "Medium", strength: "Moderate", cardTitle: "Olympus bundles ERCP accessories with scope service contracts in Germany and Austria",
    firstSeen: "18 Nov", updated: "3 Dec", franchise: "Biliary", short: "Olympus ERCP bundle", list: ["Olympus ERCP bundle", "Accessories tied to service contracts"],
    summary: "Accounts renewing service may lock in Olympus accessories. Check renewal dates.",
    draft: "Olympus is bundling ERCP accessories into scope service contracts in Germany and Austria. Please check which accounts renew service in the next quarter.",
    notes: ["Service renewals come up through Q1", "Field reports in 2 markets, one online source", "Germany and Austria from the field"], spread: ["2 markets", "Germany and Austria from the field"],
    lanes: [{ label: "Germany", sub: "3 field reports", kind: "field", days: [18.4, 21.2, 26.5] }, { label: "Austria", sub: "1 field report", kind: "field", days: [24.1] }, { label: "Online", sub: "1 source", kind: "online", days: [29.3] }],
    ticks: [18, 21, 24, 27, 30], why: [[true, "2 markets"], [true, "Field and online agree"], [false, "Contract terms not seen"]],
    sigs: [
      f(1, "Field rep, Germany", "A Cologne buyer was offered ERCP accessories inside a scope service renewal.", "Germany", "Field · 18 Nov", true),
      f(2, "Field rep, Germany", "A Frankfurt unit said the bundle covers guidewires and baskets.", "Germany", "Field · 21 Nov", true),
      f(3, "Field rep, Austria", "A Vienna hospital received the same bundle offer.", "Austria", "Field · 24 Nov", true),
      f(4, "Field rep, Germany", "A Stuttgart buyer is comparing the bundle with separate contracts.", "Germany", "Field · 26 Nov"),
      f(5, "Industry newsletter", "Describes Olympus service bundles in DACH.", "EMEA", "Online · 29 Nov"),
    ],
    suggested: ["Marketing manager, Germany", "Marketing manager, Austria"],
  },
  {
    id: "boston-guidewire-launch", competitor: "Boston Scientific", title: "launched a new ERCP guidewire in the UK", category: "Product launch", markets: "UK",
    urgency: "Low", strength: "Strong", sent: true, cardTitle: "Boston Scientific launched a new ERCP guidewire in the UK",
    firstSeen: "12 Nov", updated: "20 Nov", franchise: "Biliary", short: "Boston Scientific guidewire", list: ["Boston Scientific guidewire", "New ERCP guidewire in the UK"],
    summary: "Already shared in the 2 Dec digest. No change since.",
    draft: "Boston Scientific has launched a new ERCP guidewire in the UK. Please note any accounts evaluating it.",
    notes: ["Launch is complete, no account losses reported", "Launch confirmed online and in the field", "United Kingdom, field and online"], spread: ["1 market", "United Kingdom, field and online"],
    lanes: [{ label: "United Kingdom", sub: "2 field reports", kind: "field", days: [13.2, 17.5] }, { label: "Online", sub: "3 sources", kind: "online", days: [12.1, 12.6, 19.4] }],
    ticks: [12, 14, 16, 18, 20], why: [[true, "Launch announced"], [true, "Field and online agree"], [true, "No conflicting signal"]],
    sigs: [
      f(1, "Boston Scientific press release", "Announces the UK launch of a new ERCP guidewire.", "United Kingdom", "Online · 12 Nov", true),
      f(2, "Industry newsletter", "Covers the guidewire launch.", "United Kingdom", "Online · 12 Nov", true),
      f(3, "Field rep, UK", "A Manchester unit received samples.", "United Kingdom", "Field · 13 Nov", true),
      f(4, "Field rep, UK", "A London buyer asked how ours compares.", "United Kingdom", "Field · 17 Nov"),
      f(5, "Conference agenda", "Lists a guidewire workshop at a UK meeting.", "United Kingdom", "Online · 19 Nov"),
    ],
    suggested: ["Marketing manager, United Kingdom"],
  },
  {
    id: "fujifilm-ai-polyp", competitor: "Fujifilm", title: "rolled out an AI polyp detection upgrade", category: "Product launch", markets: "IT, FR",
    urgency: "Medium", strength: "Moderate", cardTitle: "Fujifilm rolled out an AI polyp detection upgrade in Italy and France",
    firstSeen: "25 Nov", updated: "4 Dec", franchise: "Imaging", short: "Fujifilm AI upgrade", list: ["Fujifilm AI upgrade", "Polyp detection in Italy and France"],
    summary: "Customers may ask whether we offer the same. Prepare a response for the field.",
    draft: "Fujifilm has rolled out an AI polyp detection upgrade in Italy and France. Expect customers to ask whether we offer the same.",
    notes: ["Customers are asking about it in demos", "Field reports in 2 markets and the release notes", "Italy and France, field and online"], spread: ["2 markets", "Italy and France, field and online"],
    lanes: [{ label: "Italy", sub: "2 field reports", kind: "field", days: [26.3, 30.2] }, { label: "France", sub: "1 field report", kind: "field", days: [28.4] }, { label: "Online", sub: "2 sources", kind: "online", days: [25.2, 27.6] }],
    ticks: [25, 27, 29, 31, 33], why: [[true, "2 markets"], [true, "Field and online agree"], [false, "Uptake not known yet"]],
    sigs: [
      f(1, "Fujifilm release notes", "Lists an AI polyp detection upgrade for installed processors.", "EMEA", "Online · 25 Nov", true),
      f(2, "Field rep, Italy", "A Milan unit had the upgrade installed this week.", "Italy", "Field · 26 Nov", true),
      f(3, "Industry newsletter", "Reports the upgrade rollout in Southern Europe.", "EMEA", "Online · 27 Nov", true),
      f(4, "Field rep, France", "A Lille physician asked if our system detects polyps the same way.", "France", "Field · 28 Nov"),
      f(5, "Field rep, Italy", "A Bologna buyer mentioned the upgrade during a demo.", "Italy", "Field · 30 Nov"),
    ],
    suggested: ["Marketing manager, Italy", "Marketing manager, France"],
  },
  {
    id: "cook-dk-distributor", competitor: "Cook Medical", title: "changed distributor in the Nordics", category: "Supply & availability", markets: "DK, SE",
    urgency: "Low", strength: "Weak", cardTitle: "Cook Medical is changing its Nordic distributor",
    firstSeen: "20 Nov", updated: "28 Nov", franchise: "Company level", short: "Cook distributor", list: ["Cook distributor change", "New Nordic distributor"],
    summary: "Only two field reports. Watch for delivery problems during the handover.",
    draft: "Cook Medical appears to be changing its distributor in the Nordics. Please report any delivery problems accounts mention.",
    notes: ["No delivery problems reported yet", "Field reports only · no online confirmation", "Denmark and Sweden, field only"], spread: ["2 markets", "Denmark and Sweden, field only"],
    lanes: [{ label: "Denmark", sub: "1 field report", kind: "field", days: [20.5] }, { label: "Sweden", sub: "1 field report", kind: "field", days: [27.2] }],
    ticks: [20, 22, 24, 26, 28], why: [[true, "2 markets"], [false, "No online source yet"], [true, "No conflicting signal"]],
    sigs: [
      f(1, "Field rep, Denmark", "An Aarhus buyer said Cook orders will go through a new distributor from January.", "Denmark", "Field · 20 Nov", true),
      f(2, "Field rep, Sweden", "A Gothenburg hospital received a letter about the change.", "Sweden", "Field · 27 Nov", true),
    ],
    suggested: ["Marketing manager, Nordics"],
  },
  {
    id: "steris-reprocessing", competitor: "STERIS", title: "cut lead times on endoscope reprocessors", category: "Supply & availability", markets: "UK, NL",
    urgency: "Low", strength: "Moderate", cardTitle: "STERIS cut lead times on endoscope reprocessors in the UK and the Netherlands",
    firstSeen: "14 Nov", updated: "1 Dec", franchise: "Infection prevention", short: "STERIS lead times", list: ["STERIS lead times", "Faster reprocessor delivery"],
    summary: "Faster delivery may help STERIS in reprocessing tenders. No action needed yet.",
    draft: "STERIS has cut lead times on endoscope reprocessors in the UK and the Netherlands. Keep this in mind for upcoming reprocessing tenders.",
    notes: ["Relevant for tenders next year", "Field reports and one online source agree", "UK and the Netherlands"], spread: ["2 markets", "UK and the Netherlands"],
    lanes: [{ label: "United Kingdom", sub: "2 field reports", kind: "field", days: [14.3, 22.1] }, { label: "Netherlands", sub: "1 field report", kind: "field", days: [19.6] }, { label: "Online", sub: "1 source", kind: "online", days: [27.4] }],
    ticks: [14, 18, 22, 26, 30], why: [[true, "2 markets"], [true, "Field and online agree"], [false, "Few signals"]],
    sigs: [
      f(1, "Field rep, UK", "A Sheffield unit was quoted 4 weeks delivery for a reprocessor, down from 12.", "United Kingdom", "Field · 14 Nov", true),
      f(2, "Field rep, Netherlands", "A Rotterdam hospital heard the same shorter lead time.", "Netherlands", "Field · 19 Nov", true),
      f(3, "Field rep, UK", "A Glasgow buyer confirmed faster delivery.", "United Kingdom", "Field · 22 Nov", true),
      f(4, "STERIS UK website", "Promotes stock availability for reprocessors.", "United Kingdom", "Online · 27 Nov"),
    ],
    suggested: ["Franchise lead, Infection prevention"],
  },
  {
    id: "microtech-distributor-es", competitor: "Micro-Tech", title: "signed a new distributor in Spain", category: "Market entry", markets: "ES",
    urgency: "Medium", strength: "Weak", cardTitle: "Micro-Tech signed a new distributor in Spain",
    firstSeen: "22 Nov", updated: "2 Dec", franchise: "ETM", short: "Micro-Tech Spain", list: ["Micro-Tech Spain distributor", "Wider reach for clips and snares"],
    summary: "Could widen Micro-Tech's reach for clips and snares in Spain. Watch for account visits.",
    draft: "Micro-Tech has signed a new distributor in Spain. Please report any visits to your accounts.",
    notes: ["Distributor starts visiting accounts in January", "One field report and one online source", "Spain, field and online"], spread: ["1 market", "Spain, field and online"],
    lanes: [{ label: "Spain", sub: "1 field report", kind: "field", days: [22.4] }, { label: "Online", sub: "1 source", kind: "online", days: [29.1] }],
    ticks: [22, 24, 26, 28, 30], why: [[false, "One market only"], [true, "Field and online agree"], [false, "Few signals"]],
    sigs: [
      f(1, "Field rep, Spain", "A Seville buyer said a new distributor will carry Micro-Tech from January.", "Spain", "Field · 22 Nov", true),
      f(2, "Distributor website", "Lists Micro-Tech clips and snares as a new range.", "Spain", "Online · 29 Nov", true),
    ],
    suggested: ["Marketing manager, Spain"],
  },
];

for (const o of OLDER) {
  const field = o.sigs.filter((x) => x.kind === "field").length;
  const online = o.sigs.length - field;
  EXTRA_ROWS.push({
    id: o.id, group: "watching", competitor: o.competitor, title: o.title, category: o.category, markets: o.markets, urgency: o.urgency, strength: o.strength,
    signalsText: [`${o.sigs.length} signals`, field ? `${field} field` : "", online ? `${online} online` : ""].filter(Boolean).join(" · "),
    tag: o.sent ? "Sent" : undefined, actionLabel: "View",
  });
  const lastDay = Math.max(...o.lanes.flatMap((l) => l.days));
  EXTRA_CONTENT[o.id] = {
    cardTitle: o.cardTitle,
    meta: `First seen ${o.firstSeen} · last updated ${o.updated} · ${o.sigs.length} signals from ${online ? (field ? "field teams and online research" : "online research") : "field teams"}`,
    metrics: [
      { label: "Urgency", value: o.urgency, note: o.notes[0], tone: o.urgency === "High" ? "high" : o.urgency === "Medium" ? "medium" : undefined },
      { label: "Strength", value: o.strength, note: o.notes[1], rings: true },
      { label: "Spread", value: o.spread[0], note: o.spread[1] },
    ],
    lanes: o.lanes, ticks: o.ticks, start: o.ticks[0], end: Math.max(o.ticks[o.ticks.length - 1], Math.ceil(lastDay)),
    pictureMeta: `${o.sigs.length} signals, ${o.firstSeen} to ${o.updated}`,
    whyLabel: `Why it is ${o.strength.toLowerCase()}:`, why: o.why, signals: o.sigs,
    history: [[o.updated, `AI linked signal ${o.sigs.length}`], [o.firstSeen, "Insight created"]],
    suggested: o.suggested, draft: o.draft, summary: o.summary, franchise: o.franchise, isNew: false, month: "Nov",
  };
  EXTRA_SHORT[o.id] = o.short;
  EXTRA_LIST_TEXT[o.id] = o.list;
  EXTRA_BULLETS[o.id] = o.summary;
}
EXTRA_AFTER["olympus-ercp-bundle"] = "steris-510k";
EXTRA_AFTER["fujifilm-ai-polyp"] = "olympus-ercp-bundle";
EXTRA_AFTER["microtech-distributor-es"] = "fujifilm-ai-polyp";
EXTRA_AFTER["steris-reprocessing"] = "microtech-distributor-es";
EXTRA_AFTER["cook-dk-distributor"] = "steris-reprocessing";
EXTRA_AFTER["boston-guidewire-launch"] = "cook-dk-distributor";
