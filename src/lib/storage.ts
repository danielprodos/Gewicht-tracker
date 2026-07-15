import type { AppData, Entry, Settings } from "../types";
import { DEFAULT_SHEET_URL } from "../config";

const KEY = "gewicht-tracker/v1";

export const DEFAULT_SETTINGS: Settings = {
  sheetUrl: DEFAULT_SHEET_URL || null,
  targetWeight: null,
  height: null,
  startWeight: null,
  milestones: 4,
  theme: "light",
};

function sortEntries(entries: Entry[]): Entry[] {
  return [...entries].sort((a, b) => a.date.localeCompare(b.date));
}

export function loadData(): AppData {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return { entries: [], settings: { ...DEFAULT_SETTINGS } };
    const parsed = JSON.parse(raw) as Partial<AppData>;
    const entries = Array.isArray(parsed.entries)
      ? parsed.entries.filter(
          (e): e is Entry =>
            !!e && typeof e.date === "string" && typeof e.weight === "number",
        )
      : [];
    const settings = { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) };
    // Lege/ontbrekende sheet-URL → terugvallen op de ingebouwde standaard.
    if (!settings.sheetUrl) settings.sheetUrl = DEFAULT_SETTINGS.sheetUrl;
    return { entries: sortEntries(entries), settings };
  } catch {
    return { entries: [], settings: { ...DEFAULT_SETTINGS } };
  }
}

export function saveData(data: AppData): void {
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({ entries: sortEntries(data.entries), settings: data.settings }),
    );
  } catch {
    // opslag vol of geblokkeerd — stil negeren
  }
}
