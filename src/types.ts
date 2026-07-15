// Datamodel voor de gewicht-tracker.

/** Eén gewichtsmeting. `date` is altijd ISO `YYYY-MM-DD` (één meting per dag). */
export interface Entry {
  date: string;
  weight: number; // in kg
  note?: string;
}

export type ThemeMode = "light" | "dark";

export interface Settings {
  /** URL van de Google Sheet (databron) — gepubliceerde CSV of gewone deel-URL. */
  sheetUrl: string | null;
  /** Streefgewicht in kg (optioneel). */
  targetWeight: number | null;
  /** Lengte in cm, voor BMI (optioneel). */
  height: number | null;
  /** Startgewicht in kg — anker voor de voortgangsbalk. Leeg = eerste meting. */
  startWeight: number | null;
  /** Aantal tussendoelen op de voortgangsbalk. */
  milestones: number;
  theme: ThemeMode;
}

export interface AppData {
  entries: Entry[];
  settings: Settings;
}
