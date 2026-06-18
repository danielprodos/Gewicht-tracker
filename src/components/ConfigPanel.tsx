import { CONFIG } from "../config";
import { gbp, num } from "../lib/format";

/** Read-only weergave van de actieve CONFIG-waarden. */
export function ConfigPanel() {
  return (
    <div className="card config">
      <details>
        <summary>Targets, fee &amp; wisselkoers</summary>
        <table>
          <tbody>
            <tr>
              <td>Bruto target</td>
              <td>{gbp(CONFIG.grossTarget)}</td>
            </tr>
            <tr>
              <td>Netto target</td>
              <td>{gbp(CONFIG.nettTarget)}</td>
            </tr>
            <tr>
              <td>Drempel (85% netto target)</td>
              <td>{gbp(CONFIG.threshold)}</td>
            </tr>
            <tr>
              <td>Fee-percentage</td>
              <td>{CONFIG.feePct}%</td>
            </tr>
            <tr>
              <td>Wisselkoers £ → €</td>
              <td>{CONFIG.fx.toLocaleString("nl-NL")}</td>
            </tr>
            <tr>
              <td>Auto-refresh</td>
              <td>{num(CONFIG.refreshMs / 60000)} min</td>
            </tr>
          </tbody>
        </table>
      </details>
    </div>
  );
}
