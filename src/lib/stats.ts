import type { Entry } from "../types";
import { daysBetween, parseISO, toISO } from "./format";

export interface ChartPoint {
  date: string;
  weight: number;
  avg: number | null; // 7-daags voortschrijdend gemiddelde
}

/**
 * Voortschrijdend gemiddelde over de laatste `window` metingen per punt.
 * Vroeg in de reeks (minder dan 2 punten) is er geen zinnig gemiddelde → null.
 */
export function movingAverage(entries: Entry[], window = 7): (number | null)[] {
  return entries.map((_, i) => {
    const from = Math.max(0, i - window + 1);
    const slice = entries.slice(from, i + 1);
    if (slice.length < 2) return null;
    const sum = slice.reduce((s, e) => s + e.weight, 0);
    return sum / slice.length;
  });
}

export function toChartPoints(entries: Entry[], window = 7): ChartPoint[] {
  const avg = movingAverage(entries, window);
  return entries.map((e, i) => ({ date: e.date, weight: e.weight, avg: avg[i] }));
}

export type RangeKey = "7d" | "30d" | "90d" | "180d" | "all";

export const RANGES: { key: RangeKey; label: string; days: number | null }[] = [
  { key: "7d", label: "7 dagen", days: 7 },
  { key: "30d", label: "30 dagen", days: 30 },
  { key: "90d", label: "90 dagen", days: 90 },
  { key: "180d", label: "6 maanden", days: 180 },
  { key: "all", label: "Alles", days: null },
];

export function filterByRange(entries: Entry[], range: RangeKey): Entry[] {
  const r = RANGES.find((x) => x.key === range);
  if (!r || r.days === null || entries.length === 0) return entries;
  const last = entries[entries.length - 1].date;
  const lastDate = parseISO(last);
  if (!lastDate) return entries;
  const cutoff = new Date(lastDate);
  cutoff.setDate(cutoff.getDate() - (r.days - 1));
  const cutoffISO = toISO(cutoff);
  return entries.filter((e) => e.date >= cutoffISO);
}

export function bmi(weightKg: number, heightCm: number): number {
  const m = heightCm / 100;
  return weightKg / (m * m);
}

export function bmiCategory(value: number): { label: string; tone: "green" | "amber" | "red" } {
  if (value < 18.5) return { label: "Ondergewicht", tone: "amber" };
  if (value < 25) return { label: "Gezond gewicht", tone: "green" };
  if (value < 30) return { label: "Overgewicht", tone: "amber" };
  return { label: "Obesitas", tone: "red" };
}

export interface Stats {
  count: number;
  current: number | null;
  currentDate: string | null;
  previous: number | null;
  min: Entry | null;
  max: Entry | null;
  average: number | null;
  totalChange: number | null; // laatste - eerste
  lastChange: number | null; // laatste - vorige
  spanDays: number;
  weeklyRate: number | null; // gem. kg per week over de hele reeks
  loggedDays: number;
  streak: number; // huidige reeks opeenvolgende dagen met een meting
}

export function computeStats(entries: Entry[]): Stats {
  const count = entries.length;
  if (count === 0) {
    return {
      count: 0,
      current: null,
      currentDate: null,
      previous: null,
      min: null,
      max: null,
      average: null,
      totalChange: null,
      lastChange: null,
      spanDays: 0,
      weeklyRate: null,
      loggedDays: 0,
      streak: 0,
    };
  }

  const first = entries[0];
  const last = entries[count - 1];
  const prev = count > 1 ? entries[count - 2] : null;

  let min = entries[0];
  let max = entries[0];
  let sum = 0;
  for (const e of entries) {
    if (e.weight < min.weight) min = e;
    if (e.weight > max.weight) max = e;
    sum += e.weight;
  }

  const spanDays = daysBetween(first.date, last.date);
  const totalChange = last.weight - first.weight;
  const weeklyRate = spanDays > 0 ? (totalChange / spanDays) * 7 : null;

  return {
    count,
    current: last.weight,
    currentDate: last.date,
    previous: prev ? prev.weight : null,
    min,
    max,
    average: sum / count,
    totalChange,
    lastChange: prev ? last.weight - prev.weight : null,
    spanDays,
    weeklyRate,
    loggedDays: count,
    streak: currentStreak(entries),
  };
}

/** Aantal opeenvolgende dagen (t/m de laatste meting) waarop is gelogd. */
function currentStreak(entries: Entry[]): number {
  if (entries.length === 0) return 0;
  let streak = 1;
  for (let i = entries.length - 1; i > 0; i--) {
    if (daysBetween(entries[i - 1].date, entries[i].date) === 1) streak++;
    else break;
  }
  return streak;
}

export interface Milestone {
  weight: number;
  reached: boolean;
  label: string;
}

/** Verdeel het traject start→streef in `n` gelijke tussendoelen. */
export function buildMilestones(
  start: number,
  target: number,
  current: number,
  n: number,
): Milestone[] {
  const losing = target < start;
  const out: Milestone[] = [];
  for (let i = 1; i <= n; i++) {
    const w = start + ((target - start) * i) / (n + 1);
    const reached = losing ? current <= w : current >= w;
    out.push({ weight: w, reached, label: `${w.toFixed(1)} kg` });
  }
  return out;
}

/** Voortgang van start naar streef als fractie 0..1 (geclamped). */
export function progressFraction(start: number, target: number, current: number): number {
  if (start === target) return 1;
  const f = (start - current) / (start - target);
  return Math.max(0, Math.min(1, f));
}
