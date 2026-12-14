const ROWS: [string, string, string?][] = [
  ["When", "Friday 12 December, 10:00", "Scheduled. You can cancel until then."],
  ["To", "52 recipients", "Field teams in 7 markets (42), EMEA marketing leads (6), franchise leads (4)"],
  ["Contains", "4 insights", "Olympus backorder · Cook Medical · Micro-Tech EVT · STERIS"],
  ["Channel", "Email, with a link to each manager's dashboard"],
];

/* Screen 10: confirm before the digest goes out. */
export function DigestConfirm({ onBack, onProceed }: { onBack: () => void; onProceed: () => void }) {
  return (
    <div className="a2-modal-layer top">
      <div className="a2-modal wide" role="dialog" aria-modal="true" aria-labelledby="a2-confirm-title">
        <h3 id="a2-confirm-title">Send the Week 50 digest?</h3>
        <p>Check the details. Once it has gone out, it cannot be recalled.</p>
        <dl className="a2-facts">
          {ROWS.map(([k, v, s]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd><b>{v}</b>{s && <small>{s}</small>}</dd>
            </div>
          ))}
        </dl>
        <p className="a2-amber-note">1 insight is held for a pricing review and is not included.</p>
        <div className="a2-modal-acts">
          <button type="button" className="a2-btn sm primary" onClick={onProceed}>Proceed</button>
          <span className="a2-flex" />
          <button type="button" className="a2-link plain" onClick={onBack}>Back</button>
        </div>
      </div>
    </div>
  );
}
