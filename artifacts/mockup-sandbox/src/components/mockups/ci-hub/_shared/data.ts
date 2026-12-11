export type UrgencyLevel = "High" | "Medium" | "Low";
export type StrengthLevel = "Strong" | "Moderate" | "Weak";
export type InsightStatus = "new" | "reviewed" | "sent";

export interface SignalItem {
  id: string;
  sourceType: "Field app" | "Online research";
  text: string;
  highlightedFragment?: string;
  author: string;
  date: string;
  channel: string;
  verification: string;
  flaggedPricing?: boolean;
}

export interface HistoryEntry {
  id: string;
  timestamp: string;
  description: string;
}

export interface ComplianceHold {
  reason: string;
  explanation: string;
  originalText: string;
  flaggedFragment: string;
  suggestedWording: string;
  resolved: boolean;
  publicSourceUrl?: string;
}

export interface InsightItem {
  id: string;
  title: string;
  shortTitle: string;
  digestChapter: "Supply chain" | "Launch" | "Tender" | "Quality";
  digestSummary: string;
  category: string;
  competitor: string;
  franchise: string;
  markets: string[];
  marketLabel: string;
  group: "This week" | "Keep watching";
  urgency: UrgencyLevel;
  urgencyNote: string;
  strength: StrengthLevel;
  strengthNote: string;
  spreadLabel: string;
  spreadNote: string;
  status: InsightStatus;
  firstSeen: string;
  lastUpdated: string;
  signalSummary: string;
  soWhat: string;
  signals: SignalItem[];
  suggestedRecipients: string[];
  history: HistoryEntry[];
  complianceHold?: ComplianceHold;
  includedInDigest: boolean;
}

export const INITIAL_INSIGHTS: InsightItem[] = [
  {
    id: "ins-olympus-backorder",
    title: "Olympus can't supply biopsy forceps and snares in Italy, Spain and France",
    shortTitle: "Olympus: backorder on biopsy forceps and snares after an IT outage",
    digestChapter: "Supply chain",
    digestSummary: "Accounts are short of product now and are asking for alternatives.",
    category: "Supply & availability",
    competitor: "Olympus",
    franchise: "ETM – Biopsy, snares",
    markets: ["IT", "ES", "FR"],
    marketLabel: "IT, ES, FR",
    group: "This week",
    urgency: "High",
    urgencyNote: "Accounts are short of product today",
    strength: "Strong",
    strengthNote: "Field and online agree · no conflicts",
    spreadLabel: "3 markets",
    spreadNote: "Italy and Spain from the field, France from the supply notice",
    status: "new",
    firstSeen: "2 Dec",
    lastUpdated: "Today, 07:40",
    signalSummary: "3 signals from field teams and online research",
    soWhat:
      "Olympus accounts in three markets need product now. Offer our biopsy forceps and snares this week, and check our own stock before we commit.",
    signals: [
      {
        id: "sig-1",
        sourceType: "Field app",
        text: "A hospital buyer said Olympus can't deliver snares until January.",
        author: "Field rep, Italy",
        date: "2 Dec",
        channel: "Customer meeting",
        verification: "Customer said",
      },
      {
        id: "sig-2",
        sourceType: "Field app",
        text: "Two accounts asked us for alternative biopsy forceps this week.",
        author: "Field rep, Spain",
        date: "4 Dec",
        channel: "Customer meeting",
        verification: "Customer said",
      },
      {
        id: "sig-3",
        sourceType: "Online research",
        text: "A customer supply notice lists biopsy forceps and snares as delayed in EMEA.",
        author: "Automated scan",
        date: "5 Dec",
        channel: "Olympus customer notice",
        verification: "Published",
      },
    ],
    suggestedRecipients: [
      "Marketing manager, Italy",
      "Marketing manager, Spain",
      "Marketing manager, France",
    ],
    history: [
      { id: "h-1", timestamp: "Today 07:40", description: "Linked 3rd signal from supply notice" },
      { id: "h-2", timestamp: "5 Dec", description: "Strength raised to Strong" },
      { id: "h-3", timestamp: "2 Dec", description: "Insight created from field signal" },
    ],
    includedInDigest: true,
  },
  {
    id: "ins-cook-eol",
    title: "Cook Medical biliary stent range reaches end of life in Denmark",
    shortTitle: "Cook Medical: biliary stent range reaches end of life",
    digestChapter: "Supply chain",
    digestSummary: "Danish accounts will need a new supplier by March.",
    category: "End of life",
    competitor: "Cook Medical",
    franchise: "ERCP – Biliary stents",
    markets: ["DK"],
    marketLabel: "DK",
    group: "This week",
    urgency: "High",
    urgencyNote: "Discontinuation window closes in Q1",
    strength: "Moderate",
    strengthNote: "Two independent field confirmations",
    spreadLabel: "1 market",
    spreadNote: "Denmark hospital procurement notices",
    status: "new",
    firstSeen: "3 Dec",
    lastUpdated: "Today, 06:00",
    signalSummary: "2 signals from Nordic field teams",
    soWhat:
      "Danish endoscopy units must qualify a replacement biliary stent before March. Prioritise evaluation kits for the four largest Copenhagen and Aarhus accounts.",
    signals: [
      {
        id: "sig-cook-1",
        sourceType: "Field app",
        text: "Rigshospitalet confirmed Cook Medical sent a formal discontinuation letter for plastic biliary stents effective March.",
        author: "Field rep, Denmark",
        date: "3 Dec",
        channel: "Customer meeting",
        verification: "Letter sighted",
      },
      {
        id: "sig-cook-2",
        sourceType: "Field app",
        text: "Regional tender coordinator asked for our clinical equivalence dossier on 10Fr biliary stents.",
        author: "Key Account Manager, Nordics",
        date: "6 Dec",
        channel: "Procurement call",
        verification: "Customer said",
      },
    ],
    suggestedRecipients: [
      "Nordics Commercial Lead",
      "Marketing manager, Denmark",
      "ERCP Franchise Lead",
    ],
    history: [
      { id: "hc-1", timestamp: "Today 06:00", description: "Urgency elevated to High" },
      { id: "hc-2", timestamp: "3 Dec", description: "Insight created from field signal" },
    ],
    includedInDigest: true,
  },
  {
    id: "ins-microtech-evt",
    title: "Micro-Tech launched an EVT system at ESGE, aimed at Endo-SPONGE",
    shortTitle: "Micro-Tech: EVT system launched at ESGE, aimed at Endo-SPONGE",
    digestChapter: "Launch",
    digestSummary: "Roll-out in Germany and the Netherlands expected from January.",
    category: "Product launch",
    competitor: "Micro-Tech",
    franchise: "Endoluminal – EVT",
    markets: ["EMEA", "DE", "NL", "ES"],
    marketLabel: "DE, NL, ES",
    group: "This week",
    urgency: "Medium",
    urgencyNote: "Commercial roll-out begins January",
    strength: "Moderate",
    strengthNote: "Congress booth sighting & distributor brief",
    spreadLabel: "3 markets",
    spreadNote: "EMEA launch with initial focus in DE, NL, ES",
    status: "sent",
    firstSeen: "1 Dec",
    lastUpdated: "Yesterday, 18:15",
    signalSummary: "4 signals from ESGE congress and online research",
    soWhat:
      "Micro-Tech is positioning directly against Endo-SPONGE on procedure simplicity. Prepare a clinical comparison brief for DACH and Benelux reps before January evaluations.",
    signals: [
      {
        id: "sig-mt-1",
        sourceType: "Field app",
        text: "Micro-Tech demonstrated a new endoscopic vacuum therapy kit at ESGE with CE mark approved.",
        author: "Medical Affairs, Germany",
        date: "1 Dec",
        channel: "Congress booth",
        verification: "Direct observation",
      },
      {
        id: "sig-mt-2",
        sourceType: "Online research",
        text: "Press release announces European commercial availability starting Q1 in Germany, Netherlands, and Spain.",
        author: "Automated scan",
        date: "4 Dec",
        channel: "Micro-Tech EMEA press",
        verification: "Published",
      },
    ],
    suggestedRecipients: [
      "Marketing manager, DACH",
      "Marketing manager, Benelux",
      "Endoluminal Product Lead",
    ],
    history: [
      { id: "hm-1", timestamp: "Yesterday 18:15", description: "Sent to DACH & Benelux marketing leads" },
      { id: "hm-2", timestamp: "4 Dec", description: "Linked press release confirmation" },
      { id: "hm-3", timestamp: "1 Dec", description: "Insight created from ESGE congress report" },
    ],
    includedInDigest: true,
  },
  {
    id: "ins-microtech-clips",
    title: "Micro-Tech is pushing a low-cost clip range in UK tenders",
    shortTitle: "Micro-Tech: low-cost clip range pushed in UK tenders",
    digestChapter: "Tender",
    digestSummary: "Early UK tender activity on hemostasis clips; held pending compliance edit.",
    category: "Tender activity",
    competitor: "Micro-Tech",
    franchise: "Hemostasis – Clips",
    markets: ["UK"],
    marketLabel: "UK",
    group: "This week",
    urgency: "Medium",
    urgencyNote: "Tenders are open this quarter",
    strength: "Weak",
    strengthNote: "One field signal · not confirmed online",
    spreadLabel: "1 market",
    spreadNote: "United Kingdom, from the field",
    status: "new",
    firstSeen: "9 Dec",
    lastUpdated: "Today, 06:00",
    signalSummary: "1 signal from a field team",
    soWhat:
      "Micro-Tech is bidding for clip business in UK tenders. One source so far, so treat it as an early signal and watch for more.",
    signals: [
      {
        id: "sig-clip-1",
        sourceType: "Field app",
        text: "A procurement lead said Micro-Tech's clip bid came in at about [PRICE] per unit in the latest tender.",
        highlightedFragment: "came in at about [PRICE] per unit",
        author: "Field rep, UK",
        date: "9 Dec",
        channel: "Customer meeting",
        verification: "Customer said",
        flaggedPricing: true,
      },
    ],
    suggestedRecipients: [
      "Marketing manager, UK & Ireland",
      "UK Tender Desk",
    ],
    history: [
      { id: "hcl-1", timestamp: "Today 06:00", description: "Flagged competitor price (not public)" },
      { id: "hcl-2", timestamp: "9 Dec", description: "Insight created from field signal" },
    ],
    complianceHold: {
      reason: "Held for review: competitor pricing",
      explanation:
        "Competition law does not allow us to share a competitor's price unless it is publicly available. This price came from a customer conversation, so remove it before the insight can be sent.",
      originalText:
        "A procurement lead said Micro-Tech's clip bid came in at about [PRICE] per unit in the latest tender.",
      flaggedFragment: "came in at about [PRICE] per unit",
      suggestedWording:
        "A procurement lead said Micro-Tech bid for clips in the latest tender.",
      resolved: false,
    },
    includedInDigest: false,
  },
  {
    id: "ins-olympus-duodenoscope",
    title: "Olympus image drop-out complaints reported on duodenoscope in NL",
    shortTitle: "Olympus: image drop-out complaints on a duodenoscope",
    digestChapter: "Quality",
    digestSummary: "Isolated technical complaint in one Dutch centre; monitoring for wider pattern.",
    category: "Quality complaint",
    competitor: "Olympus",
    franchise: "ERCP – Duodenoscopes",
    markets: ["NL"],
    marketLabel: "NL",
    group: "This week",
    urgency: "Medium",
    urgencyNote: "Monitor for repeat incidents",
    strength: "Weak",
    strengthNote: "Single hospital report · uncorroborated",
    spreadLabel: "1 market",
    spreadNote: "Netherlands, single centre",
    status: "reviewed",
    firstSeen: "7 Dec",
    lastUpdated: "Yesterday, 14:20",
    signalSummary: "1 signal from Benelux clinical specialist",
    soWhat:
      "One Dutch centre experienced intermittent video drop-out during ERCP procedures. Too early for commercial positioning — keep on watch for additional market reports.",
    signals: [
      {
        id: "sig-duo-1",
        sourceType: "Field app",
        text: "Endoscopy nurse manager mentioned two cases of brief image drop-out on their current Olympus duodenoscope fleet.",
        author: "Clinical specialist, NL",
        date: "7 Dec",
        channel: "Service follow-up",
        verification: "Customer said",
      },
    ],
    suggestedRecipients: ["Marketing manager, Netherlands", "EMEA Quality Intelligence"],
    history: [
      { id: "hd-1", timestamp: "Yesterday 14:20", description: "Marked as reviewed by CI Lead" },
      { id: "hd-2", timestamp: "7 Dec", description: "Insight created from field signal" },
    ],
    includedInDigest: false,
  },
  {
    id: "ins-steris-510k",
    title: "STERIS filed a 510(k) for a new polypectomy snare range",
    shortTitle: "STERIS: 510(k) submitted for a new snare range",
    digestChapter: "Launch",
    digestSummary: "No EMEA impact yet. Expected in Europe in 2027 at the earliest.",
    category: "Regulatory",
    competitor: "STERIS",
    franchise: "ETM – Biopsy, snares",
    markets: ["Global"],
    marketLabel: "Global",
    group: "Keep watching",
    urgency: "Low",
    urgencyNote: "Long-horizon regulatory filing",
    strength: "Strong",
    strengthNote: "Verified FDA 510(k) database entry",
    spreadLabel: "Global",
    spreadNote: "US filing; CE mark timeline unannounced",
    status: "reviewed",
    firstSeen: "30 Nov",
    lastUpdated: "3 Dec",
    signalSummary: "2 signals from regulatory database monitoring",
    soWhat:
      "No near-term commercial impact in EMEA. Track for MDR/CE submission milestones in H2 2026 to prepare lifecycle defence.",
    signals: [
      {
        id: "sig-st-1",
        sourceType: "Online research",
        text: "FDA 510(k) database lists new cold and hot polypectomy snare family submitted by STERIS Endoscopy.",
        author: "Automated scan",
        date: "30 Nov",
        channel: "FDA 510(k) registry",
        verification: "Published",
      },
    ],
    suggestedRecipients: ["Upstream Portfolio Strategy", "ETM Franchise Lead"],
    history: [
      { id: "hs-1", timestamp: "3 Dec", description: "Categorised under Keep watching" },
      { id: "hs-2", timestamp: "30 Nov", description: "Insight created from FDA registry scan" },
    ],
    includedInDigest: true,
  },
];

export const DIGEST_EXECUTIVE_SUMMARY = {
  headline:
    "Two competitors have supply problems we can act on this week, and one has launched against us.",
  bullets: [
    "Olympus cannot supply biopsy forceps and snares in three markets.",
    "Cook Medical is ending a biliary stent range in Denmark.",
    "Micro-Tech has moved into EVT against Endo-SPONGE.",
  ],
};
