import Papa from "papaparse";
import { computeFee } from "./fee";

export interface DayRow {
  /** Genormaliseerde datum jjjj-mm-dd. */
  date: string;
  /** Bruto-omzet in hele ponden. */
  gross: number;
  /** Netto-omzet in hele ponden. */
  nett: number;
  /** Fee in euro's voor deze stand. */
  feeEur: number;
}

/**
 * Strip alle tekens behalve cijfers en een minteken; behandel als hele ponden.
 * Werkt voor "£3.301.378", "3,301,378", "3301378", "" -> 0.
 */
function parseAmount(raw: string | undefined): number {
  if (!raw) return 0;
  const cleaned = raw.replace(/[^0-9-]/g, "");
  if (cleaned === "" || cleaned === "-") return 0;
  return parseInt(cleaned, 10);
}

/**
 * Normaliseer een datum naar jjjj-mm-dd.
 * Accepteert "dd-mm-jjjj", "jjjj-mm-dd" (scheidingsteken - of /).
 * Geeft "" terug als de datum niet te parsen is.
 */
function normalizeDate(raw: string | undefined): string {
  if (!raw) return "";
  const parts = raw.trim().split(/[-/]/);
  if (parts.length !== 3) return "";
  const [a, b, c] = parts;
  if (a.length === 4) {
    // jjjj-mm-dd
    return `${a}-${b.padStart(2, "0")}-${c.padStart(2, "0")}`;
  }
  // dd-mm-jjjj
  return `${c}-${b.padStart(2, "0")}-${a.padStart(2, "0")}`;
}

/**
 * Parse de gepubliceerde CSV naar oplopend gesorteerde dagstanden.
 * - header-rij overslaan
 * - rijen zonder netto (leeg/0) overslaan
 * - alleen kolommen 0/1/2 gebruiken
 */
export function parseCsv(text: string): DayRow[] {
  const result = Papa.parse<string[]>(text.trim(), { skipEmptyLines: true });
  const rows = result.data;
  if (rows.length <= 1) return [];

  const out: DayRow[] = [];
  // Sla de eerste rij (kolomkoppen) over.
  for (let i = 1; i < rows.length; i++) {
    const row = rows[i];
    if (!row) continue;
    const date = normalizeDate(row[0]);
    const gross = parseAmount(row[1]);
    const nett = parseAmount(row[2]);
    if (!date || nett <= 0) continue;
    out.push({ date, gross, nett, feeEur: computeFee(nett).feeEur });
  }

  out.sort((x, y) => (x.date < y.date ? -1 : x.date > y.date ? 1 : 0));
  return out;
}
