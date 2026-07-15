import type { Entry } from "../types";
import { parseCSV } from "./backup";

/**
 * Zet een Google Sheet-URL om naar een CSV-URL die de browser kan ophalen.
 * - Al een CSV/gepubliceerde URL → ongewijzigd.
 * - Gewone edit/deel-URL → gviz CSV-export (vereist "iedereen met de link kan
 *   bekijken"). Aanrader blijft "Publiceren op internet → CSV".
 */
export function normalizeSheetUrl(input: string): string {
  const url = (input || "").trim();
  if (!url) return "";
  if (/output=csv|[?&]format=csv|tqx=out:csv/.test(url)) return url;

  // Gepubliceerde URL ("Publiceren op internet"): .../d/e/<id>/pubhtml of /pub
  // → CSV-variant is .../d/e/<id>/pub?output=csv. (Deze id werkt NIET met gviz.)
  const pubMatch = /\/spreadsheets\/d\/e\/([a-zA-Z0-9-_]+)/.exec(url);
  if (pubMatch) {
    const gidMatch = /[#&?]gid=(\d+)/.exec(url);
    const gid = gidMatch ? `&gid=${gidMatch[1]}` : "";
    return `https://docs.google.com/spreadsheets/d/e/${pubMatch[1]}/pub?output=csv${gid}`;
  }

  // Gewone edit/deel-URL → gviz CSV (vereist "iedereen met de link kan bekijken").
  const idMatch = /\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/.exec(url);
  if (idMatch) {
    const id = idMatch[1];
    const gidMatch = /[#&?]gid=(\d+)/.exec(url);
    const gid = gidMatch ? gidMatch[1] : "0";
    return `https://docs.google.com/spreadsheets/d/${id}/gviz/tq?tqx=out:csv&gid=${gid}`;
  }
  return url;
}

export interface SheetResult {
  entries: Entry[];
  skipped: number;
  error: string | null;
}

/** Haal de metingen op uit de Google Sheet (kolommen Datum + Gewicht). */
export async function fetchSheetEntries(rawUrl: string): Promise<SheetResult> {
  const url = normalizeSheetUrl(rawUrl);
  if (!url) return { entries: [], skipped: 0, error: "Geen sheet-URL ingesteld." };

  try {
    const res = await fetch(url, { redirect: "follow" });
    if (!res.ok) {
      return { entries: [], skipped: 0, error: `Sheet niet bereikbaar (status ${res.status}).` };
    }
    const text = await res.text();
    const { entries, skipped } = parseCSV(text);
    if (entries.length === 0) {
      return {
        entries,
        skipped,
        error: "Geen geldige rijen gevonden. Zorg voor kolommen 'Datum' en 'Gewicht'.",
      };
    }
    entries.sort((a, b) => a.date.localeCompare(b.date));
    return { entries, skipped, error: null };
  } catch {
    return {
      entries: [],
      skipped: 0,
      error:
        "Kon de sheet niet laden (internet of toegang). Gebruik 'Bestand → Delen → Publiceren op internet → CSV' en plak die URL.",
    };
  }
}
