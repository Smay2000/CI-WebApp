import { RSM_EXTRA } from "./rsmInsights";
import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { type InsightRowData, type Urgency } from "@/a2/_shared/data";
import { ALL_ROWS, CONTENT, type Sig } from "./content";
import { EXTRA_BULLETS } from "./moreInsights";
import { OVERVIEW } from "./overview";
import { DEFAULT_SEL, type DashSel, type DashSort } from "@/app/dashData";

export type Status = "new" | "open" | "sent" | "held";
export type HoldStage = "held" | "applied" | "saved" | "public";

export interface Insight extends InsightRowData {
  status: Status;
  isNew: boolean;
  cardTitle: string;
  summary: string;
  /* Suggested action, shown under the summary on the card. */
  action: string;
  franchise: string;
  history: [string, string][];
  sentToday: boolean;
  sentAt?: string;
  recipients: string[];
  sentMessage: string;
  signals: Sig[];
}

export interface DigestState {
  selection: string[];
  when: string;
  subject: string;
  intro: string;
  bullets: Record<string, string>;
  scheduled: boolean;
  scheduledAt?: string;
}

const now = () => {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

/* Signal count line ("14 signals · 9 field · 5 online") after some signals are deleted. */
function recount(text: string, gone: Sig[], left: number) {
  const num = (re: RegExp) => Number(text.match(re)?.[1] ?? 0);
  const total = Math.max(num(/^(\d+) signal/) - gone.length, Math.min(left, 1));
  const field = Math.max(num(/(\d+) field/) - gone.filter((s) => s.kind === "field").length, 0);
  const online = Math.max(num(/(\d+) online/) - gone.filter((s) => s.kind === "online").length, 0);
  return [`${total} ${total === 1 ? "signal" : "signals"}`, field ? `${field} field` : "", online ? `${online} online` : ""].filter(Boolean).join(" · ");
}

const seed = (): Insight[] =>
  ALL_ROWS.map((r) => {
    const c = CONTENT[r.id];
    return {
      ...r,
      status: r.held ? "held" : r.tag === "Sent" ? "sent" : c.isNew ? "new" : "open",
      isNew: c.isNew,
      cardTitle: c.cardTitle,
      summary: OVERVIEW[r.id]?.summary ?? c.summary,
      action: OVERVIEW[r.id]?.action ?? "",
      franchise: c.franchise,
      history: c.history,
      sentToday: false,
      sentAt: r.tag === "Sent" ? "2 Dec digest" : undefined,
      recipients: [],
      sentMessage: "",
      signals: c.signals,
    };
  });

export type Role = "ci-lead" | "rsm";
export const ROLES: Record<Role, { name: string; sub: string; initials: string; blurb: string; pill: string }> = {
  "ci-lead": { name: "CI Lead", sub: "Upstream EMEA Marketing", initials: "CL", blurb: "Review, edit and send insights", pill: "CI Lead view" },
  rsm: { name: "Regional sales manager", sub: "Italy · ETM", initials: "RS", blurb: "Insights for your markets, read only", pill: "Regional sales manager view" },
};
/* Read-only role: everything the CI Lead has cleared, so the held pricing insight is hidden. */
const visibleToRsm = (i: Insight) => !i.held;

export interface NotifyPrefs { urgent: boolean; digest: boolean; weekly: boolean }

interface Store {
  /* Insights visible to the signed-in role. */
  insights: Insight[];
  role: Role | null;
  setRole: (r: Role | null) => void;
  notify: NotifyPrefs;
  setNotify: (p: NotifyPrefs) => void;
  market: string;
  setMarket: (m: string) => void;
  hold: HoldStage;
  replacement: string;
  publicSource: string;
  applyEdit: (text: string) => void;
  saveEdit: () => void;
  discardEdit: () => void;
  markPublic: (url: string) => void;
  send: (id: string, recipients: string[], message: string) => void;
  undoSend: (id: string) => void;
  resend: (id: string, recipients: string[], message: string) => void;
  update: (id: string, patch: Partial<Pick<Insight, "cardTitle" | "summary" | "action" | "urgency" | "strength" | "category" | "markets" | "signals">>) => void;
  digest: DigestState;
  dashSel: DashSel;
  setDashSel: (s: DashSel) => void;
  /* Regional sales manager sort, shared by the dashboard table and the list beside an open card. */
  dashSort: DashSort;
  setDashSort: (s: DashSort) => void;
  setSelection: (ids: string[]) => void;
  starred: string[];
  toggleStar: (id: string) => void;
  setStarred: (ids: string[]) => void;
  setDigest: (patch: Partial<DigestState>) => void;
  schedule: () => void;
  cancelDigest: () => void;
}

const Ctx = createContext<Store | null>(null);

export const DEFAULT_NEW = "submitted an offer for clips";

export function StoreProvider({ children }: { children: ReactNode }) {
  const [insights, setInsights] = useState<Insight[]>(seed);
  const [market, setMarket] = useState("All EMEA");
  const [dashSel, setDashSel] = useState<DashSel>(DEFAULT_SEL);
  const [dashSort, setDashSort] = useState<DashSort>("priority");
  /* Landing on New: every new insight that can be sent starts starred, so the digest is ready as is. */
  const [starred, setStarred] = useState<string[]>(() => seed().filter((i) => i.status === "new").map((i) => i.id));
  const [role, setRole] = useState<Role | null>("ci-lead");
  const [notify, setNotify] = useState<NotifyPrefs>({ urgent: true, digest: true, weekly: false });
  const [hold, setHold] = useState<HoldStage>("held");
  const [replacement, setReplacement] = useState(DEFAULT_NEW);
  const [publicSource, setPublicSource] = useState("");
  const [digest, setDigestState] = useState<DigestState>({
    selection: ["olympus-backorder", "cook-eol", "microtech-evt", "steris-510k"],
    when: "Fri 12 Dec · 10:00",
    subject: "Weekly digest, week 50: two supply openings and one new launch",
    intro: "Two competitors have supply problems we can act on this week, and one has launched against us.",
    bullets: {
      "olympus-backorder": "Olympus cannot supply biopsy forceps and snares in Italy, Spain and France. This is the best chance this quarter to win its accounts.",
      "cook-eol": "Cook Medical is ending a biliary stent range in Denmark. Its accounts will need a new supplier by March.",
      "microtech-evt": "Micro-Tech has moved into EVT against Endo-SPONGE. Expect pressure in Germany and the Netherlands from January.",
      ...EXTRA_BULLETS,
    },
    scheduled: false,
  });

  const patch = useCallback((id: string, fn: (i: Insight) => Insight) => {
    setInsights((list) => list.map((i) => (i.id === id ? fn(i) : i)));
  }, []);

  const clearHold = (what: string) =>
    patch("microtech-clips", (i) => ({ ...i, status: "open", held: false, tag: undefined, actionLabel: "View", history: [[`Today ${now()}`, what], ...i.history] }));

  const store: Store = {
    insights: role === "rsm" ? [...insights.filter(visibleToRsm), ...RSM_EXTRA] : insights,
    role,
    setRole,
    notify,
    setNotify,
    market,
    setMarket,
    hold,
    replacement,
    publicSource,
    applyEdit: (text) => { setReplacement(text); setHold("applied"); },
    saveEdit: () => { setHold("saved"); clearHold("CI Lead removed the competitor price · hold cleared"); },
    discardEdit: () => { setHold("held"); setReplacement(DEFAULT_NEW); },
    markPublic: (url) => { setPublicSource(url); setHold("public"); clearHold("CI Lead added a public source for the price · hold cleared"); },
    send: (id, recipients, message) =>
      patch(id, (i) => ({
        ...i, status: "sent", tag: "Sent", sentToday: true, sentAt: `Today, ${now()}`, recipients, sentMessage: message,
        history: [[`Today ${now()}`, `Sent to ${recipients.length} ${recipients.length === 1 ? "person" : "people"} by CI Lead`], ...i.history],
      })),
    undoSend: (id) =>
      patch(id, (i) => ({
        ...i, status: CONTENT[id].isNew ? "new" : "open", tag: undefined, sentToday: false, sentAt: undefined, recipients: [],
        history: i.history.slice(1),
      })),
    resend: (id, recipients, message) =>
      patch(id, (i) => ({
        ...i, recipients: [...i.recipients, ...recipients.filter((r) => !i.recipients.includes(r))], sentMessage: message || i.sentMessage,
        history: [[`Today ${now()}`, `Also sent to ${recipients.join(", ")} by CI Lead`], ...i.history],
      })),
    update: (id, p) => patch(id, (i) => {
      const next = { ...i, ...p, history: [[`Today ${now()}`, "Card edited by CI Lead"], ...i.history] as [string, string][] };
      if (p.signals) {
        const gone = (i.signals ?? CONTENT[i.id].signals).filter((s) => !p.signals!.some((n) => n.n === s.n));
        if (gone.length) next.signalsText = recount(i.signalsText, gone, p.signals.length);
      }
      return next;
    }),
    digest,
    dashSel,
    setDashSel,
    dashSort,
    setDashSort,
    setSelection: (ids) => setDigestState((d) => ({ ...d, selection: ids })),
    starred: starred ?? [],
    setStarred: (ids) => setStarred(ids),
    toggleStar: (id) => setStarred((s) => ((s ?? []).includes(id) ? (s ?? []).filter((x) => x !== id) : [...(s ?? []), id])),
    setDigest: (p) => setDigestState((d) => ({ ...d, ...p })),
    schedule: () => setDigestState((d) => ({ ...d, scheduled: true, scheduledAt: now() })),
    cancelDigest: () => setDigestState((d) => ({ ...d, scheduled: false, scheduledAt: undefined })),
  };

  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function useStore() {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore outside provider");
  return s;
}

/* Insights visible in the current market. */
export function useMarketInsights() {
  const { insights, market } = useStore();
  return useMemo(() => {
    if (market === "All EMEA") return insights;
    return insights.filter((i) => i.markets.split(", ").includes(market) || i.markets === "Global");
  }, [insights, market]);
}

export const URGENCY_RANK: Record<Urgency, number> = { High: 0, Medium: 1, Low: 2 };
