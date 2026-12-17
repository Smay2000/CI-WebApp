import type { Lane } from "@/a2/_shared/Drawer";
import { ROWS, countryName, type DashRow } from "@/app/dashData";
import { CONTENT, ORDER, type CardContent, type Sig } from "./content";
import { OVERVIEW } from "./overview";
import type { Insight } from "./store";

/* Cards for the regional sales manager dashboard rows that have no CI Lead card. Built from the row itself so every
   dashboard insight opens. Read-only role, so these live outside the CI Lead's store and never change. */

const CITIES: Record<string, string[]> = {
  IT: ["Milan", "Rome", "Turin", "Bologna", "Naples", "Florence", "Padua", "Genoa"],
  ES: ["Madrid", "Barcelona", "Valencia", "Seville"],
  FR: ["Paris", "Lyon", "Marseille", "Lille"],
  DE: ["Munich", "Hamburg", "Cologne", "Frankfurt"],
  NL: ["Amsterdam", "Rotterdam", "Utrecht"],
};

type Line = (city: string, comp: string) => string;
const FIELD: Record<string, Line[]> = {
  "Supply and availability": [
    (c, k) => `A ${c} buyer said ${k} gave no restock date.`,
    (c) => `A ${c} unit asked about our alternative range.`,
    (c) => `A ${c} hospital is splitting orders across suppliers.`,
    (c, k) => `${c} nurses said ${k} deliveries arrive in part only.`,
  ],
  "Tender activity": [
    (c, k) => `A ${c} procurement office confirmed the ${k} offer.`,
    (c) => `A ${c} buyer shared the shortlist with our rep.`,
    (c, k) => `A ${c} account said ${k} quoted [PRICE] per unit.`,
    (c) => `A ${c} unit asked us to match the terms.`,
  ],
  Launch: [
    (c, k) => `A ${c} unit received ${k} samples this week.`,
    (c) => `A ${c} physician asked how ours compares.`,
    (c, k) => `${k} reps demonstrated it to a ${c} team.`,
    (c) => `A ${c} buyer asked for our product sheet.`,
  ],
  "Training and events": [
    (c) => `Two ${c} endoscopists attended the session.`,
    (c, k) => `${k} reps invited ${c} nurses by email.`,
    (c) => `A ${c} unit said the session covered hands-on practice.`,
    (c) => `A ${c} physician asked if we run a similar course.`,
  ],
  Regulatory: [
    (c) => `A ${c} buyer asked when the range reaches Europe.`,
    (c, k) => `${k} reps mentioned the filing to a ${c} unit.`,
  ],
  Quality: [
    (c) => `A ${c} unit logged a complaint with the supplier.`,
    (c) => `A ${c} physician asked about our image quality.`,
    (c) => `A ${c} buyer paused a reorder pending a fix.`,
  ],
};
const ONLINE: Record<string, ((k: string) => [string, string])[]> = {
  "Supply and availability": [(k) => ["Distributor website", `Lists the ${k} range as delayed, no date given.`], () => ["Industry newsletter", "Reports supply problems for the range in Europe."]],
  "Tender activity": [() => ["Regional tender portal", "Publishes the award notice."], (k) => ["Industry newsletter", `Covers the ${k} offer.`]],
  Launch: [(k) => [`${k} press release`, "Announces the launch."], () => ["Industry newsletter", "Covers the launch."]],
  "Training and events": [() => ["Event page", "Lists the session and the speakers."], (k) => [`${k} social post`, "Shares photos from the session."]],
  Regulatory: [() => ["FDA database", "Lists the 510(k) submission."]],
  Quality: [() => ["User forum", "A physician describes the same problem."]],
};

/* Small deterministic random from the row id, so cards look the same on every load. */
function rng(seed: string) {
  let h = 2166136261;
  for (const ch of seed) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909); return ((h ^= h >>> 16) >>> 0) / 4294967296; };
}

/* Titles that already name a place need no "in Italy". */
const PLACE = /Ital|Milan|Rome|Turin|Naples|Lazio|Lombardy|Tuscany|Veneto|Piedmont|Bologna|Madrid|France/;
const joinNames = (xs: string[]) => (xs.length < 2 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

function build(r: DashRow): { ins: Insight; content: CardContent } {
  const rand = rng(r.id);
  const nov = !r.isNew;
  const [from, to] = nov ? [12, 28] : [2, 7];
  const total = r.strength === "Strong" ? 8 : r.strength === "Moderate" ? 5 : 3;
  const onlineN = r.strength === "Weak" ? (rand() < 0.5 ? 0 : 1) : r.strength === "Moderate" ? 1 : 2;
  const fieldN = total - onlineN;
  const fieldLines = FIELD[r.theme] ?? FIELD.Launch;
  const onlineLines = ONLINE[r.theme] ?? ONLINE.Launch;
  const day = () => Math.round((from + rand() * (to - from)) * 10) / 10;
  const mon = nov ? "Nov" : "Dec";
  const fmt = (d: number) => `${Math.floor(d)} ${mon}`;

  type Raw = { day: number; country: string; kind: "field" | "online"; source: string; text: string };
  const raw: Raw[] = [];
  for (let i = 0; i < fieldN; i++) {
    const cc = r.countries[i % r.countries.length];
    const cities = CITIES[cc] ?? [countryName(cc)];
    const city = cities[Math.floor(rand() * cities.length)];
    const text = i === 0 ? `A ${city} account reported that ${r.competitor} ${r.title}.` : fieldLines[(i - 1) % fieldLines.length](city, r.competitor);
    raw.push({ day: i === 0 ? from + 0.3 : day(), country: cc, kind: "field", source: `Field rep, ${countryName(cc)}`, text });
  }
  for (let i = 0; i < onlineN; i++) {
    const [source, text] = onlineLines[i % onlineLines.length](r.competitor);
    raw.push({ day: day(), country: "EMEA", kind: "online", source, text });
  }
  raw.sort((a, b) => a.day - b.day);
  const signals: Sig[] = raw.map((x, i) => ({
    n: i + 1, source: x.source, text: x.text, market: x.country === "EMEA" ? "EMEA" : countryName(x.country), kind: x.kind,
    meta: `${x.kind === "field" ? "Field" : "Online"} · ${fmt(x.day)}`, key: i < 3,
  }));

  const lanes: Lane[] = r.countries.map((cc) => {
    const days = raw.filter((x) => x.kind === "field" && x.country === cc).map((x) => x.day);
    return { label: countryName(cc), sub: `${days.length} field ${days.length === 1 ? "report" : "reports"}`, kind: "field" as const, days };
  }).filter((l) => l.days.length > 0);
  const onDays = raw.filter((x) => x.kind === "online").map((x) => x.day);
  if (onDays.length) lanes.push({ label: "Online", sub: `${onDays.length} ${onDays.length === 1 ? "source" : "sources"}`, kind: "online", days: onDays });
  const step = nov ? 4 : 1;
  const ticks: number[] = [];
  for (let d = from; d <= to; d += step) ticks.push(d);

  const names = r.countries.map(countryName);
  const where = r.sub.endsWith("EMEA") ? "across Europe" : `in ${joinNames(names)}`;
  const first = Math.min(...raw.map((x) => x.day));
  const last = Math.max(...raw.map((x) => x.day));
  const sources = onlineN ? (fieldN ? "field teams and online research" : "online research") : "field teams";
  const markets = `${names.length} ${names.length === 1 ? "market" : "markets"}`;
  const category = r.sub.split(" · ")[0];
  const summary = r.urgency === "High"
    ? "Accounts are affected now. Contact them this week."
    : r.urgency === "Medium" ? "Worth raising with the accounts involved at the next visit." : "No action needed yet. Keep an eye on it.";

  const content: CardContent = {
    cardTitle: PLACE.test(r.title) ? `${r.competitor} ${r.title}` : `${r.competitor} ${r.title} ${where}`,
    meta: `First seen ${fmt(first)} · last updated ${fmt(last)} · ${total} signals from ${sources}`,
    metrics: [
      { label: "Urgency", value: r.urgency, note: summary.split(". ")[0], tone: r.urgency === "High" ? "high" : r.urgency === "Medium" ? "medium" : undefined },
      { label: "Strength", value: r.strength, note: onlineN && fieldN ? "Field and online agree" : "Field reports only · no online confirmation", rings: true },
      { label: "Spread", value: markets, note: `${joinNames(names)}${onlineN ? ", field and online" : ", field only"}` },
    ],
    lanes, ticks, start: from, end: Math.max(to, Math.ceil(last)),
    pictureMeta: `${total} signals, ${fmt(first)} to ${fmt(last)}`,
    whyLabel: `Why it is ${r.strength.toLowerCase()}:`,
    why: [[names.length > 1, names.length > 1 ? markets : "One market only"], [!!(onlineN && fieldN), onlineN && fieldN ? "Field and online agree" : "No online source yet"], [total >= 5, total >= 5 ? "Several signals" : "Few signals"]],
    signals,
    history: [[fmt(last), `AI linked signal ${total}`], [fmt(first), "Insight created"]],
    suggested: ["Sales rep, Milan", "Sales rep, Rome"],
    draft: `${r.competitor} ${r.title}. Please raise it with your accounts.`,
    summary, franchise: r.franchise, isNew: !!r.isNew, month: nov ? "Nov" : undefined,
  };
  const signalsText = [`${total} signals`, fieldN ? `${fieldN} field` : "", onlineN ? `${onlineN} online` : ""].filter(Boolean).join(" · ");
  const ins: Insight = {
    id: r.id, group: r.isNew ? "week" : "watching", competitor: r.competitor, title: r.title, category, markets: r.countries.join(", "),
    urgency: r.urgency, strength: r.strength as Insight["strength"], signalsText, actionLabel: "View",
    status: r.isNew ? "new" : "open", isNew: !!r.isNew, cardTitle: content.cardTitle,
    summary: OVERVIEW[r.id]?.summary ?? summary, action: OVERVIEW[r.id]?.action ?? "", franchise: r.franchise,
    history: content.history, sentToday: false, recipients: [], sentMessage: "", signals,
  };
  return { ins, content };
}

/* Rows the CI Lead has no insight for. Checked against the CI Lead's list, not CONTENT, because CONTENT already holds
   these cards when this module is re-run by a hot reload (which used to leave the list empty). */
export const RSM_EXTRA: Insight[] = ROWS.filter((r) => !ORDER.includes(r.id)).map((r) => {
  const { ins, content } = build(r);
  CONTENT[r.id] = content;
  return ins;
});
