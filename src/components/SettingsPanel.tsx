import { useRef, useState } from "react";
import type { AppData, Entry, Settings } from "../types";
import { bmi, bmiCategory } from "../lib/stats";
import { exportBackup, exportCSV, parseBackup, parseCSV } from "../lib/backup";
import { fmtNum } from "../lib/format";

interface Props {
  data: AppData;
  settings: Settings;
  currentWeight: number | null;
  onChange: (patch: Partial<Settings>) => void;
  onImportEntries: (entries: Entry[], mode: "merge" | "replace") => void;
  onRestore: (data: AppData) => void;
  onClearAll: () => void;
}

export default function SettingsPanel({
  data,
  settings,
  currentWeight,
  onChange,
  onImportEntries,
  onRestore,
  onClearAll,
}: Props) {
  const csvInput = useRef<HTMLInputElement>(null);
  const backupInput = useRef<HTMLInputElement>(null);
  const [msg, setMsg] = useState<string | null>(null);

  function num(v: string): number | null {
    if (v.trim() === "") return null;
    const n = Number(v.replace(",", "."));
    return Number.isFinite(n) && n > 0 ? n : null;
  }

  function handleCSV(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      const { entries, skipped } = parseCSV(String(reader.result));
      if (entries.length === 0) {
        setMsg("Geen geldige rijen gevonden in het CSV-bestand.");
        return;
      }
      onImportEntries(entries, "merge");
      setMsg(
        `${entries.length} metingen geïmporteerd${skipped ? `, ${skipped} overgeslagen` : ""}.`,
      );
    };
    reader.readAsText(file);
  }

  function handleBackup(file: File) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const restored = parseBackup(String(reader.result));
        onRestore(restored);
        setMsg(`Back-up teruggezet: ${restored.entries.length} metingen.`);
      } catch {
        setMsg("Kon de back-up niet lezen — ongeldig bestand.");
      }
    };
    reader.readAsText(file);
  }

  const previewBmi =
    currentWeight !== null && settings.height ? bmi(currentWeight, settings.height) : null;
  const cat = previewBmi !== null ? bmiCategory(previewBmi) : null;

  return (
    <div className="card settings">
      <p className="section-label">Instellingen</p>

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
        <button className="btn" type="button" onClick={() => exportCSV(data.entries)}>
          Exporteer CSV
        </button>
        <button className="btn" type="button" onClick={() => csvInput.current?.click()}>
          Importeer CSV
        </button>
        <button className="btn" type="button" onClick={() => exportBackup(data)}>
          Back-up (JSON)
        </button>
        <button className="btn" type="button" onClick={() => backupInput.current?.click()}>
          Zet back-up terug
        </button>
        <button
          className="btn danger"
          type="button"
          onClick={() => {
            if (confirm("Alle metingen en instellingen wissen? Dit kan niet ongedaan worden.")) {
              onClearAll();
              setMsg("Alles gewist.");
            }
          }}
        >
          Alles wissen
        </button>
      </div>

      {msg && <p className="settings-msg">{msg}</p>}

      <input
        ref={csvInput}
        type="file"
        accept=".csv,text/csv"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleCSV(f);
          e.target.value = "";
        }}
      />
      <input
        ref={backupInput}
        type="file"
        accept=".json,application/json"
        hidden
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleBackup(f);
          e.target.value = "";
        }}
      />
    </div>
  );
}
