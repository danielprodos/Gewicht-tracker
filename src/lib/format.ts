// Nederlandse opmaak van getallen en datums.

const kgFmt = new Intl.NumberFormat("nl-NL", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

const signedKgFmt = new Intl.NumberFormat("nl-NL", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
  signDisplay: "exceptZero",
});

export function fmtKg(n: number): string {
  return `${kgFmt.format(n)} kg`;
}

export function fmtSignedKg(n: number): string {
  // -0 → 0 om "-0,0 kg" te voorkomen
  const v = Object.is(n, -0) ? 0 : n;
  return `${signedKgFmt.format(v)} kg`;
}

export function fmtNum(n: number, digits = 1): string {
  return new Intl.NumberFormat("nl-NL", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(n);
}

/** ISO `YYYY-MM-DD` → `di 6 jul` (kort) of `6 juli 2026` (lang). */
export function fmtDate(iso: string, long = false): string {
  const d = parseISO(iso);
  if (!d) return iso;
  return new Intl.DateTimeFormat("nl-NL", {
    weekday: long ? undefined : "short",
    day: "numeric",
    month: long ? "long" : "short",
    year: long ? "numeric" : undefined,
  }).format(d);
}

/** Vandaag als ISO-datum in lokale tijd. */
export function todayISO(): string {
  return toISO(new Date());
}

export function toISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/** Parse `YYYY-MM-DD` naar een lokale Date (middernacht), of null. */
export function parseISO(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(d.getTime()) ? null : d;
}

/** Aantal dagen tussen twee ISO-datums (b - a). */
export function daysBetween(aISO: string, bISO: string): number {
  const a = parseISO(aISO);
  const b = parseISO(bISO);
  if (!a || !b) return 0;
  return Math.round((b.getTime() - a.getTime()) / 86_400_000);
}
