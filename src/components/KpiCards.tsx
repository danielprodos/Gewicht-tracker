import { CONFIG } from "../config";
import { feeAtTarget } from "../lib/fee";
import { eur, gbp, num, pct } from "../lib/format";
import type { DayRow } from "../lib/parse";

function Kpi({ label, value, sub }: { label: string; value: string; sub: string }) {
  return (
    <div className="card kpi">
      <p className="label">{label}</p>
      <div className="value">{value}</div>
      <div className="sub">{sub}</div>
    </div>
  );
}

export function KpiCards({ current }: { current: DayRow }) {
  const feeTarget = feeAtTarget();
  return (
    <div className="kpis">
      <Kpi
        label="Netto nu"
        value={gbp(current.nett)}
        sub={`${pct(current.nett / CONFIG.nettTarget)} van netto target`}
      />
      <Kpi
        label="Bruto nu"
        value={gbp(current.gross)}
        sub={`${pct(current.gross / CONFIG.grossTarget)} van bruto target`}
      />
      <Kpi
        label="Drempel (85% netto target)"
        value={gbp(CONFIG.threshold)}
        sub="eerste fee vanaf hier"
      />
      <Kpi
        label="Fee bij netto target"
        value={eur(feeTarget)}
        sub={`bij £ ${num(CONFIG.nettTarget)} netto`}
      />
    </div>
  );
}
