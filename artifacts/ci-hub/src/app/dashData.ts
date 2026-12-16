import type { Urgency } from "@/a2/_shared/data";

const URGENCY_RANK: Record<Urgency, number> = { High: 0, Medium: 1, Low: 2 };

/* Demo insights behind the dashboard. The default selection (ETM, Italy, all competitors) gives the wireframe numbers:
   12 insights; Olympus 5, Micro-Tech 4, Cook Medical 2, STERIS 1; supply 4, launch 3, tender 3, training 2. */
export interface DashRow { id: string; competitor: string; title: string; sub: string; theme: string; franchise: string; countries: string[]; urgency: Urgency; strength: string; opens?: boolean; isNew?: boolean }
const ALL_EU = ["IT", "ES", "FR", "DE", "NL"];
export const ROWS: DashRow[] = [
  { id: "olympus-backorder", competitor: "Olympus", title: "can't supply biopsy forceps and snares", sub: "Supply & availability · IT, ES, FR", theme: "Supply and availability", franchise: "ETM", countries: ["IT", "ES", "FR"], urgency: "High", strength: "Strong", opens: true, isNew: true },
  { id: "olympus-loan", competitor: "Olympus", title: "offered free loan stock to two Milan accounts", sub: "Account offer · IT", theme: "Tender activity", franchise: "ETM", countries: ["IT"], urgency: "High", strength: "Moderate", isNew: true },
  { id: "microtech-evt", competitor: "Micro-Tech", title: "launched an EVT system aimed at Endo-SPONGE", sub: "Product launch · EMEA", theme: "Launch", franchise: "ETM", countries: ALL_EU, urgency: "Medium", strength: "Moderate", isNew: true },
  { id: "microtech-workshop", competitor: "Micro-Tech", title: "ran a clip workshop for Milan endoscopists", sub: "Training and events · IT", theme: "Training and events", franchise: "ETM", countries: ["IT"], urgency: "Medium", strength: "Moderate", isNew: true },
  { id: "cook-stent-eol", competitor: "Cook Medical", title: "biliary stent range reaches end of life", sub: "Supply & availability · IT", theme: "Supply and availability", franchise: "ETM", countries: ["IT"], urgency: "Medium", strength: "Moderate", isNew: true },
  { id: "olympus-snare-delay", competitor: "Olympus", title: "backorder on a duodenoscope accessory range", sub: "Supply & availability · IT", theme: "Supply and availability", franchise: "ETM", countries: ["IT"], urgency: "Medium", strength: "Moderate" },
  { id: "microtech-tender", competitor: "Micro-Tech", title: "bid on clips in a Lombardy regional tender", sub: "Tender activity · IT", theme: "Tender activity", franchise: "ETM", countries: ["IT"], urgency: "Medium", strength: "Weak" },
  { id: "olympus-ration", competitor: "Olympus", title: "is rationing biopsy forceps to key accounts", sub: "Supply & availability · IT", theme: "Supply and availability", franchise: "ETM", countries: ["IT"], urgency: "Medium", strength: "Weak" },
  { id: "olympus-preview", competitor: "Olympus", title: "previewed a single-use duodenoscope at a Rome congress", sub: "Product launch · IT", theme: "Launch", franchise: "ETM", countries: ["IT"], urgency: "Low", strength: "Weak" },
  { id: "microtech-clip", competitor: "Micro-Tech", title: "launched a new rotatable clip", sub: "Product launch · IT, ES", theme: "Launch", franchise: "ETM", countries: ["IT", "ES"], urgency: "Low", strength: "Moderate" },
  { id: "cook-veneto", competitor: "Cook Medical", title: "won a Veneto tender for dilation balloons", sub: "Tender activity · IT", theme: "Tender activity", franchise: "ETM", countries: ["IT"], urgency: "Low", strength: "Weak" },
  { id: "steris-turin", competitor: "STERIS", title: "ran a reprocessing training day in Turin", sub: "Training and events · IT", theme: "Training and events", franchise: "ETM", countries: ["IT"], urgency: "Low", strength: "Weak" },
  { id: "fujifilm-service", competitor: "Fujifilm", title: "offered extended service contracts to Madrid hospitals", sub: "Tender activity · ES", theme: "Tender activity", franchise: "ETM", countries: ["ES"], urgency: "Medium", strength: "Moderate" },
  { id: "microtech-madrid", competitor: "Micro-Tech", title: "ran clip training for nurses in Madrid", sub: "Training and events · ES", theme: "Training and events", franchise: "ETM", countries: ["ES"], urgency: "Low", strength: "Weak" },
  { id: "steris-510k", competitor: "STERIS", title: "submitted a 510(k) for a new snare range", sub: "Regulatory · DE", theme: "Regulatory", franchise: "ETM", countries: ["DE"], urgency: "Low", strength: "Strong" },
  { id: "olympus-dropout", competitor: "Olympus", title: "has image drop-out complaints on a duodenoscope", sub: "Quality complaint · IT, NL", theme: "Quality", franchise: "Single-use scopes", countries: ["IT", "NL"], urgency: "Medium", strength: "Weak" },
  { id: "boston-stent", competitor: "Boston Scientific", title: "launched a biliary stent in France", sub: "Product launch · FR", theme: "Launch", franchise: "Pancreaticobiliary", countries: ["FR"], urgency: "Medium", strength: "Moderate" },
  { id: "cook-biliary-it", competitor: "Cook Medical", title: "is ending a biliary stent range", sub: "End of life · IT, DK", theme: "Supply and availability", franchise: "Pancreaticobiliary", countries: ["IT"], urgency: "High", strength: "Moderate" },
  ...([
    ["boston-ercp-it", "Boston Scientific", "cut prices on ERCP guidewires in Milan", "Pricing · IT", "Tender activity", "Medium", "Moderate"],
    ["olympus-balloon-it", "Olympus", "launched a stone extraction balloon", "Product launch · IT", "Launch", "Medium", "Moderate"],
    ["cook-sphinct-it", "Cook Medical", "is short of sphincterotomes in Lazio", "Supply & availability · IT", "Supply and availability", "Medium", "Weak"],
    ["boston-cholangio-it", "Boston Scientific", "ran a cholangioscopy course in Bologna", "Training and events · IT", "Training and events", "Low", "Moderate"],
    ["microtech-biliary-it", "Micro-Tech", "bid on biliary stents in a Tuscany tender", "Tender activity · IT", "Tender activity", "Low", "Weak"],
    ["olympus-eus-it", "Olympus", "offered EUS needle bundles to Naples hospitals", "Account offer · IT", "Tender activity", "Low", "Weak"],
    ["boston-stent-it", "Boston Scientific", "extended a pancreatic stent range", "Product launch · IT", "Launch", "Low", "Moderate"],
    ["cook-guidewire-it", "Cook Medical", "trained Rome nurses on a new guidewire", "Training and events · IT", "Training and events", "Low", "Weak"],
  ] as const).map(([id, competitor, title, sub, theme, urgency, strength]): DashRow => ({ id, competitor, title, sub, theme, franchise: "Pancreaticobiliary", countries: ["IT"], urgency, strength })),
  ...([
    ["steris-reprocess-it", "STERIS", "launched a faster reprocessing cycle", "Product launch · IT", "Launch", "Medium", "Moderate"],
    ["steris-tender-it", "STERIS", "won a Piedmont washer-disinfector tender", "Tender activity · IT", "Tender activity", "Low", "Moderate"],
    ["olympus-ip-it", "Olympus", "ran an infection control webinar for Italian nurses", "Training and events · IT", "Training and events", "Low", "Weak"],
    ["steris-supply-it", "STERIS", "is short of detergent cartridges in Italy", "Supply & availability · IT", "Supply and availability", "Low", "Weak"],
  ] as const).map(([id, competitor, title, sub, theme, urgency, strength]): DashRow => ({ id, competitor, title, sub, theme, franchise: "Infection prevention", countries: ["IT"], urgency, strength })),
  ...([
    ["ambu-duodeno-it", "Ambu", "offered single-use duodenoscope trials in Milan", "Account offer · IT", "Tender activity", "Medium", "Moderate"],
    ["boston-exalt-it", "Boston Scientific", "cut the price of a single-use duodenoscope", "Pricing · IT", "Tender activity", "Low", "Weak"],
  ] as const).map(([id, competitor, title, sub, theme, urgency, strength]): DashRow => ({ id, competitor, title, sub, theme, franchise: "Single-use scopes", countries: ["IT"], urgency, strength })),
];

export const COUNTRY_NAMES: [string, string][] = [["IT", "Italy"], ["ES", "Spain"], ["FR", "France"], ["DE", "Germany"], ["NL", "Netherlands"]];
export const countryName = (c: string) => COUNTRY_NAMES.find(([k]) => k === c)?.[1] ?? c;

export interface DashSel { fr: string; country: string; comp: string }
/* The dashboard opens with no filters: every franchise, country and competitor. */
export const DEFAULT_SEL: DashSel = { fr: "", country: "", comp: "" };
export type DashFilter = "all" | "new" | "urgent";

export const inSelection = (s: DashSel, r: DashRow, skip?: keyof DashSel) =>
  (skip === "fr" || !s.fr || r.franchise === s.fr) && (skip === "country" || !s.country || r.countries.includes(s.country)) && (skip === "comp" || !s.comp || r.competitor === s.comp);

export const matchesDashFilter = (f: DashFilter) => (r: DashRow) => (f === "new" ? !!r.isNew : f === "urgent" ? r.urgency === "High" : true);

export function readDashFilter(search: string): DashFilter {
  const f = new URLSearchParams(search).get("f");
  /* The dashboard lands on New; All insights is ?f=all. */
  return f === "all" ? "all" : "new";
}

/* Sort orders for the dashboard table. "Priority" is the order the CI team set. */
export type DashSort = "priority" | "urgency" | "strength" | "competitor";
const STRENGTH_RANK: Record<string, number> = { Strong: 0, Moderate: 1, Weak: 2 };
const byRows = (a: DashRow, b: DashRow) => ROWS.indexOf(a) - ROWS.indexOf(b);
export const DASH_SORTS: Record<DashSort, (a: DashRow, b: DashRow) => number> = {
  priority: (a, b) => URGENCY_RANK[a.urgency] - URGENCY_RANK[b.urgency] || byRows(a, b),
  urgency: (a, b) => URGENCY_RANK[a.urgency] - URGENCY_RANK[b.urgency] || (STRENGTH_RANK[a.strength] ?? 3) - (STRENGTH_RANK[b.strength] ?? 3) || byRows(a, b),
  strength: (a, b) => (STRENGTH_RANK[a.strength] ?? 3) - (STRENGTH_RANK[b.strength] ?? 3) || URGENCY_RANK[a.urgency] - URGENCY_RANK[b.urgency] || byRows(a, b),
  competitor: (a, b) => a.competitor.localeCompare(b.competitor) || byRows(a, b),
};
export const DASH_SORT_OPTIONS: { value: DashSort; label: string }[] = [
  { value: "priority", label: "Priority" },
  { value: "urgency", label: "Urgency, high first" },
  { value: "strength", label: "Strength, strongest first" },
  { value: "competitor", label: "Competitor, A to Z" },
];

