import { useEffect, useState } from "react";
import { Icon, icons } from "@/a2/_shared/Shell";
import { Modal } from "./Shell";
import { exportExcel, exportPdf, exportPowerPoint, type ExportScope } from "./exporters";

type Format = "pptx" | "pdf" | "xlsx" | "link";

const FORMATS: { id: Format; label: string; note: string; action: string }[] = [
  { id: "pptx", label: "PowerPoint", note: "Quarterly competitor slides", action: "Export slides" },
  { id: "pdf", label: "PDF", note: "To read or print", action: "Export PDF" },
  { id: "xlsx", label: "Excel", note: "The data behind the charts", action: "Export Excel" },
  { id: "link", label: "Link", note: "Opens this view live", action: "Copy link" },
];

const downloadIcon = "M12 4v11M7 10l5 5 5-5M5 20h14";

export function ExportDialog({ scope, link, onClose, onChangeFilters }: {
  scope: ExportScope; link: string; onClose: () => void; onChangeFilters: () => void;
}) {
  const [format, setFormat] = useState<Format>("pptx");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState("");
  const [error, setError] = useState("");
  const current = FORMATS.find((f) => f.id === format)!;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const run = async () => {
    setBusy(true); setDone(""); setError("");
    try {
      if (format === "pptx") await exportPowerPoint(scope);
      else if (format === "pdf") await exportPdf(scope);
      else if (format === "xlsx") await exportExcel(scope);
      else await navigator.clipboard.writeText(link);
      setDone(format === "link" ? "Link copied to the clipboard." : "Download started.");
    } catch (e) {
      setError(format === "link" ? `Could not copy the link. Copy it from here: ${link}` : `Export failed: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal>
      <div className="a2-modal ci-export" role="dialog" aria-modal="true" aria-labelledby="ci-export-title" data-testid="dialog-export">
        <div className="ci-export-head">
          <h3 id="ci-export-title">Export or share this view</h3>
          <button type="button" className="a2-xbtn" aria-label="Close" onClick={onClose} data-testid="button-export-close"><Icon d={icons.close} small /></button>
        </div>
        <p className="ci-export-label">FORMAT</p>
        <div className="ci-export-formats" role="radiogroup" aria-label="Format">
          {FORMATS.map((f) => (
            <button key={f.id} type="button" role="radio" aria-checked={format === f.id}
              className={`ci-export-format${format === f.id ? " on" : ""}`}
              onClick={() => { setFormat(f.id); setDone(""); setError(""); }} data-testid={`format-${f.id}`}>
              <b>{f.label}</b>
              <small>{f.note}</small>
            </button>
          ))}
        </div>
        <p className="ci-export-label">WHICH VIEW</p>
        <div className="ci-export-chips">
          {scope.chips.map((c) => <span key={c} className="ci-export-chip">{c}</span>)}
          <button type="button" className="a2-link plain ci-export-change" onClick={onChangeFilters} data-testid="button-export-change">Change filters</button>
        </div>
        <div className="ci-export-foot">
          <span className={error ? "ci-export-err" : done ? "ci-export-ok" : ""} role="status">
            {error || done || `${scope.rows.length} ${scope.rows.length === 1 ? "insight" : "insights"} in this view`}
          </span>
          <span className="a2-flex" />
          <button type="button" className="a2-link plain" onClick={onClose}>Cancel</button>
          <button type="button" className="a2-btn sm primary" onClick={run} disabled={busy || scope.rows.length === 0} data-testid="button-export-run">
            {busy ? <span className="a2-spin" aria-label="Exporting" /> : <Icon d={format === "link" ? icons.arrowRight : downloadIcon} small />}
            {current.action}
          </button>
        </div>
      </div>
    </Modal>
  );
}
