import Papa from "papaparse";
import type { AppData, Entry } from "../types";
import { DEFAULT_SETTINGS } from "./storage";

/** Trigger een download in de browser. */
function download(filename: string, content: string, type: string): void {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function stamp(): string {
  const d = new Date();
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}`;
}

// ---- CSV ----

export function exportCSV(entries: Entry[]): void {
  const rows = entries.map((e) => ({
    datum: e.date,
    gewicht_kg: e.weight,
    notitie: e.note ?? "",
  }));
  const csv = Papa.unparse(rows, { columns: ["datum", "gewicht_kg", "notitie"] });
  download(`gewicht-${stamp()}.csv`, csv, "text/csv;charset=utf-8");
}

export interface ImportResult {
  entries: Entry[];
  skipped: number;
}

/** Parse CSV. Herkent kolommen datum/gewicht (+ notitie), flexibel qua koppen. */
export function parseCSV(text: string): ImportResult {
  const parsed = Papa.parse<Record<string, string>>(text, {
    header: true,
    skipEmptyLines: true,
    transformHeader: (h) => h.trim().toLowerCase(),
  });

  const entries: Entry[] = [];
  let skipped = 0;

  for (const row of parsed.data) {
    const dateRaw = pick(row, ["datum", "date"]);
    const weightRaw = pick(row, ["gewicht_kg", "gewicht", "weight", "kg"]);
    const note = pick(row, ["notitie", "note", "opmerking"]);

    // Lege rij of een geplande datum zonder gewicht → stil overslaan (geen fout).
    if (!weightRaw) continue;

    const date = normalizeDate(dateRaw);
    const weight = parseNumber(weightRaw);
    if (!date || weight === null) {
      skipped++;
      continue;
    }
    entries.push({ date, weight, ...(note ? { note } : {}) });
  }

  return { entries, skipped };
}

function pick(row: Record<string, string>, keys: string[]): string {
  for (const k of keys) {
    if (row[k] != null && row[k] !== "") return String(row[k]).trim();
  }
  return "";
}

/** Accepteert `YYYY-MM-DD`, `DD-MM-YYYY`, `DD/MM/YYYY`. */
function normalizeDate(raw: string): string | null {
  if (!raw) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
  const m = /^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/.exec(raw);
  if (m) {
    const [, d, mo, y] = m;
    return `${y}-${mo.padStart(2, "0")}-${d.padStart(2, "0")}`;
  }
  return null;
}

function parseNumber(raw: string): number | null {
  if (!raw) return null;
  // "83,4" of "83.4" → 83.4
  const cleaned = raw.replace(/\s/g, "").replace(",", ".");
  const n = Number(cleaned);
  return Number.isFinite(n) && n > 0 ? n : null;
}

// ---- JSON backup ----

export function exportBackup(data: AppData): void {
  download(
    `gewicht-backup-${stamp()}.json`,
    JSON.stringify(data, null, 2),
    "application/json",
  );
}

export function parseBackup(text: string): AppData {
  const parsed = JSON.parse(text) as Partial<AppData>;
  const entries = Array.isArray(parsed.entries)
    ? parsed.entries.filter(
        (e): e is Entry =>
          !!e && typeof e.date === "string" && typeof e.weight === "number",
      )
    : [];
  return {
    entries,
    settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
  };
}
