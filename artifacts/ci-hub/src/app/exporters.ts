import type { Insight } from "@/store/store";

export interface ExportScope {
  chips: string[];
  rows: Insight[];
}

const NAVY = "14487E";
const stamp = () => new Date().toISOString().slice(0, 10);
const fileBase = () => `ci-hub-insights-${stamp()}`;
const statusLabel = (i: Insight) =>
  i.held ? "Compliance hold" : i.status === "sent" ? "Sent" : i.status === "new" ? "New" : "Reviewed";

const HEAD = ["Competitor", "Insight", "Category", "Markets", "Franchise", "Urgency", "Strength", "Signals", "Status"];
const cells = (i: Insight) => [
  i.competitor, i.title, i.category, i.markets, i.franchise, i.urgency, i.strength, i.signalsText, statusLabel(i),
];

export async function exportExcel({ chips, rows }: ExportScope) {
  const { default: writeXlsxFile } = await import("write-excel-file/browser");
  const data = [
    [{ value: "CI Hub · Endoscopy EMEA", fontWeight: "bold" as const }],
    [{ value: `View: ${chips.join(" · ")}` }],
    [],
    HEAD.map((h) => ({ value: h, fontWeight: "bold" as const })),
    ...rows.map((i) => cells(i).map((v) => ({ value: v }))),
  ];
  await writeXlsxFile(data, {
    sheet: "Insights",
    columns: [{ width: 16 }, { width: 58 }, { width: 22 }, { width: 14 }, { width: 18 }, { width: 10 }, { width: 11 }, { width: 28 }, { width: 16 }],
  }).toFile(`${fileBase()}.xlsx`);
}

export async function exportPdf({ chips, rows }: ExportScope) {
  const { jsPDF } = await import("jspdf");
  const { default: autoTable } = await import("jspdf-autotable");
  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
  doc.setFillColor(`#${NAVY}`);
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 64, "F");
  doc.setTextColor("#FFFFFF");
  doc.setFontSize(18);
  doc.text("CI Hub · Insights", 36, 40);
  doc.setTextColor("#475569");
  doc.setFontSize(10);
  doc.text(`View: ${chips.join(" · ")}   ·   Exported ${stamp()}`, 36, 88);
  autoTable(doc, {
    startY: 102,
    head: [HEAD],
    body: rows.map(cells),
    styles: { fontSize: 9, cellPadding: 6, textColor: "#0F172A" },
    headStyles: { fillColor: `#${NAVY}`, textColor: "#FFFFFF" },
    alternateRowStyles: { fillColor: "#F3F6FA" },
    columnStyles: { 1: { cellWidth: 200 } },
    margin: { left: 36, right: 36 },
  });
  doc.save(`${fileBase()}.pdf`);
}

export async function exportPowerPoint({ chips, rows }: ExportScope) {
  const { default: PptxGenJS } = await import("pptxgenjs");
  const pptx = new PptxGenJS();
  pptx.layout = "LAYOUT_WIDE";
  const font = "Calibri";

  const title = pptx.addSlide();
  title.background = { color: "0C2344" };
  title.addShape(pptx.ShapeType.rect, { x: 0, y: 0, w: 4.44, h: 0.08, fill: { color: NAVY } });
  title.addShape(pptx.ShapeType.rect, { x: 4.44, y: 0, w: 4.44, h: 0.08, fill: { color: "8B2FD6" } });
  title.addShape(pptx.ShapeType.rect, { x: 8.88, y: 0, w: 4.45, h: 0.08, fill: { color: "00C1DE" } });
  title.addText("COMPETITOR INSIGHTS", { x: 0.7, y: 2.3, w: 12, h: 0.4, fontFace: font, fontSize: 14, color: "4CE0F5", bold: true, charSpacing: 3 });
  title.addText("Endoscopy EMEA", { x: 0.7, y: 2.75, w: 12, h: 0.9, fontFace: font, fontSize: 40, color: "FFFFFF", bold: true });
  title.addText(`${chips.join(" · ")}  ·  ${rows.length} insights  ·  ${stamp()}`, { x: 0.7, y: 3.7, w: 12, h: 0.4, fontFace: font, fontSize: 14, color: "C8D9EC" });

  const table = pptx.addSlide();
  table.addText("Insights in this view", { x: 0.5, y: 0.35, w: 12, h: 0.5, fontFace: font, fontSize: 24, color: NAVY, bold: true });
  const headRow = ["Competitor", "Insight", "Markets", "Urgency", "Strength", "Status"].map((h) => ({
    text: h, options: { bold: true, color: "FFFFFF", fill: { color: NAVY } },
  }));
  const urgencyColor = (u: string) => (u === "High" ? "D9383A" : u === "Medium" ? "B4690E" : "64748B");
  const bodyRows = rows.map((i) => [
    { text: i.competitor }, { text: i.title }, { text: i.markets },
    { text: i.urgency, options: { color: urgencyColor(i.urgency), bold: true } },
    { text: i.strength }, { text: statusLabel(i) },
  ]);
  table.addTable([headRow, ...bodyRows], {
    x: 0.5, y: 1.05, w: 12.33, colW: [1.6, 5.4, 1.4, 1.1, 1.3, 1.53],
    fontFace: font, fontSize: 11, color: "0F172A", border: { type: "solid", pt: 0.5, color: "E2E8F0" }, rowH: 0.42,
  });

  for (const i of rows) {
    const s = pptx.addSlide();
    s.addText(`${i.competitor} · ${i.category} · ${i.markets}`, { x: 0.5, y: 0.35, w: 12, h: 0.35, fontFace: font, fontSize: 12, color: "64748B" });
    s.addText(i.cardTitle, { x: 0.5, y: 0.75, w: 12.3, h: 1, fontFace: font, fontSize: 26, color: NAVY, bold: true, valign: "top" });
    s.addText(i.summary, { x: 0.5, y: 1.9, w: 8, h: 2.5, fontFace: font, fontSize: 15, color: "0F172A", valign: "top" });
    s.addShape(pptx.ShapeType.rect, { x: 9, y: 1.9, w: 3.8, h: 2.5, fill: { color: "EDF3FA" }, line: { color: "EDF3FA" } });
    s.addText(
      [
        { text: "Urgency  ", options: { color: "64748B" } },
        { text: i.urgency, options: { color: urgencyColor(i.urgency), bold: true, breakLine: true } },
        { text: "Strength  ", options: { color: "64748B" } },
        { text: i.strength, options: { bold: true, breakLine: true } },
        { text: "Evidence  ", options: { color: "64748B" } },
        { text: i.signalsText, options: { breakLine: true } },
        { text: "Status  ", options: { color: "64748B" } },
        { text: statusLabel(i) },
      ],
      { x: 9.2, y: 2.05, w: 3.5, h: 2.2, fontFace: font, fontSize: 13, color: "0F172A", valign: "top", paraSpaceAfter: 8 },
    );
  }
  await pptx.writeFile({ fileName: `${fileBase()}.pptx` });
}
