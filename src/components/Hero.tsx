import { CONFIG } from "../config";
import type { FeeResult } from "../lib/fee";
import { eur, gbp, gbpSigned } from "../lib/format";

export function Hero({ fee, date }: { fee: FeeResult; date: string }) {
  return (
    <div className="hero">
      <div>
        <p className="label">Verwachte performance fee · {date}</p>
        <div className="amount mono">{eur(fee.feeEur)}</div>
        <div className="breakdown">
          = {gbp(fee.feeGbp)} × {CONFIG.fx.toLocaleString("nl-NL")} · {CONFIG.feePct}%
          over netto boven drempel
        </div>
      </div>
      <div className="right">
        <p className="label">Netto boven drempel</p>
        <div className={`big ${fee.status}`}>{gbpSigned(fee.nettAboveThreshold)}</div>
      </div>
    </div>
  );
}
