import type { Entry, Settings } from "../types";
import { bmi, bmiCategory } from "../lib/stats";
import { exportCSV } from "../lib/backup";
import { fmtNum } from "../lib/format";

interface Props {
  settings: Settings;
  entries: Entry[];
  currentWeight: number | null;
  onChange: (patch: Partial<Settings>) => void;
}

export default function SettingsPanel({ settings, entries, currentWeight, onChange }: Props) {
  function num(v: string): number | null {
    if (v.trim() === "") return null;
    const n = Number(v.replace(",", "."));
    return Number.isFinite(n) && n > 0 ? n : null;
  }

  const previewBmi =
    currentWeight !== null && settings.height ? bmi(currentWeight, settings.height) : null;
  const cat = previewBmi !== null ? bmiCategory(previewBmi) : null;

  return (
    <div className="card settings">
      <p className="section-label">Instellingen</p>

      <label className="field sheet-field">
        <span>Google Sheet-URL (databron)</span>
        <input
          type="text"
          placeholder="Plak hier je gepubliceerde CSV- of deel-URL van de sheet"
          value={settings.sheetUrl ?? ""}
          onChange={(e) => onChange({ sheetUrl: e.target.value.trim() || null })}
        />
      </label>
      <p className="muted sheet-hint">
        Kolommen <strong>Datum</strong> en <strong>Gewicht</strong>. Aanrader: in Google Sheets
        via <em>Bestand → Delen → Publiceren op internet → CSV</em>, en plak die URL hier. De app
        ververst automatisch elke 5 minuten.
      </p>

      <div className="settings-grid">
        <label className="field">
          <span>Streefgewicht (kg)</span>
          <input
            type="number"
            step="0.1"
            min="1"
            value={settings.targetWeight ?? ""}
            placeholder="—"
            onChange={(e) => onChange({ targetWeight: num(e.target.value) })}
          />
        </label>
        <label className="field">
          <span>Startgewicht (kg)</span>
          <input
            type="number"
            step="0.1"
            min="1"
            value={settings.startWeight ?? ""}
            placeholder="eerste meting"
            onChange={(e) => onChange({ startWeight: num(e.target.value) })}
          />
        </label>
        <label className="field">
          <span>Lengte (cm)</span>
          <input
            type="number"
            step="1"
            min="1"
            value={settings.height ?? ""}
            placeholder="voor BMI"
            onChange={(e) => onChange({ height: num(e.target.value) })}
          />
        </label>
        <label className="field">
          <span>Tussendoelen</span>
          <input
            type="number"
            step="1"
            min="0"
            max="10"
            value={settings.milestones}
            onChange={(e) =>
              onChange({ milestones: Math.max(0, Math.min(10, Number(e.target.value) || 0)) })
            }
          />
        </label>
      </div>

      {previewBmi !== null && cat && (
        <p className="bmi-preview">
          BMI bij huidig gewicht: <strong className="mono">{fmtNum(previewBmi)}</strong> —{" "}
          <span className={`tone-${cat.tone}`}>{cat.label}</span>
        </p>
      )}

      <div className="settings-actions">
        <button
          className="btn"
          type="button"
          disabled={entries.length === 0}
          onClick={() => exportCSV(entries)}
        >
          Exporteer CSV
        </button>
      </div>
      <p className="muted settings-foot">
        Streef-, start-, lengte- en thema-instellingen worden lokaal per apparaat bewaard. De
        gewichtsdata komt uitsluitend uit de gekoppelde Google Sheet.
      </p>
    </div>
  );
}
