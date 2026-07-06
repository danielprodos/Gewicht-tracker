import { useEffect, useState } from "react";
import type { Entry } from "../types";
import { fmtKg, todayISO } from "../lib/format";

interface Props {
  entries: Entry[];
  onSave: (entry: Entry) => void;
  /** Datum die van buitenaf geladen moet worden in het formulier (bewerken). */
  prefillDate?: string | null;
}

export default function EntryForm({ entries, onSave, prefillDate }: Props) {
  const [date, setDate] = useState(todayISO());
  const [weight, setWeight] = useState("");
  const [note, setNote] = useState("");

  // Laad een bestaande meting in het formulier wanneer "bewerk" wordt aangeklikt.
  useEffect(() => {
    if (!prefillDate) return;
    const e = entries.find((x) => x.date === prefillDate);
    setDate(prefillDate);
    setWeight(e ? String(e.weight) : "");
    setNote(e?.note ?? "");
  }, [prefillDate]); // eslint-disable-line react-hooks/exhaustive-deps

  const existing = entries.find((e) => e.date === date);
  const last = entries.length ? entries[entries.length - 1] : null;

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const w = Number(weight.replace(",", "."));
    if (!date || !Number.isFinite(w) || w <= 0) return;
    onSave({ date, weight: Math.round(w * 10) / 10, note: note.trim() || undefined });
    setWeight("");
    setNote("");
  }

  return (
    <form className="card entry-form" onSubmit={submit}>
      <p className="section-label">Meting invoeren</p>
      <div className="entry-grid">
        <label className="field">
          <span>Datum</span>
          <input
            type="date"
            value={date}
            max={todayISO()}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>
        <label className="field">
          <span>Gewicht (kg)</span>
          <input
            type="number"
            inputMode="decimal"
            step="0.1"
            min="1"
            placeholder={last ? String(last.weight) : "bijv. 82,5"}
            value={weight}
            onChange={(e) => setWeight(e.target.value)}
            required
          />
        </label>
        <label className="field grow">
          <span>Notitie (optioneel)</span>
          <input
            type="text"
            placeholder="bijv. na training"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
        </label>
        <button type="submit" className="btn primary entry-submit">
          {existing ? "Bijwerken" : "Opslaan"}
        </button>
      </div>
      {existing && (
        <p className="entry-hint">
          Er is al een meting op deze datum ({fmtKg(existing.weight)}). Opslaan overschrijft
          die.
        </p>
      )}
    </form>
  );
}
