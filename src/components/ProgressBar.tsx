import { CONFIG } from "../config";
import type { FeeResult } from "../lib/fee";
import { gbpAxis } from "../lib/format";

export function ProgressBar({ nett, fee }: { nett: number; fee: FeeResult }) {
  const { nettTarget, threshold } = CONFIG;
  const fillPct = Math.max(0, Math.min(100, (nett / nettTarget) * 100));
  const thresholdPct = (threshold / nettTarget) * 100;

  return (
    <div className="card">
      <div className="progress-head">
        <p className="section-label">Netto richting drempel &amp; target</p>
        <span className="scale">
          {gbpAxis(nett)} / {gbpAxis(nettTarget)}
        </span>
      </div>
      <div className="track">
        <div className={`fill ${fee.status}`} style={{ width: `${fillPct}%` }} />
        <div className="marker" style={{ left: `${thresholdPct}%` }} />
      </div>
      <div className="progress-labels">
        <span>£0</span>
        <span className="drempel" style={{ left: `${thresholdPct}%` }}>
          drempel {gbpAxis(threshold)}
        </span>
        <span>target {gbpAxis(nettTarget)}</span>
      </div>
    </div>
  );
}
