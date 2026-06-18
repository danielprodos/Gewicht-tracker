// nl-NL getalnotatie. Bedragen zonder decimalen.

const nf0 = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 0 });
const nf1 = new Intl.NumberFormat("nl-NL", { maximumFractionDigits: 1 });

/** Heel getal in nl-NL notatie, bv. 2868562 -> "2.868.562". */
export function num(value: number): string {
  return nf0.format(Math.round(value));
}

/** Bedrag in ponden, bv. "£ 2.868.562". */
export function gbp(value: number): string {
  return `£ ${num(value)}`;
}

/** Bedrag in euro's, bv. "€ 2.195". */
export function eur(value: number): string {
  return `€ ${num(value)}`;
}

/** Bedrag in ponden met expliciet teken, bv. "+£ 38.177" / "-£ 70.576". */
export function gbpSigned(value: number): string {
  const sign = value < 0 ? "-" : "+";
  return `${sign}£ ${num(Math.abs(value))}`;
}

/** Percentage met 1 decimaal, bv. "86,1%". */
export function pct(fraction: number): string {
  return `${nf1.format(fraction * 100)}%`;
}

/** Verkort as-label voor ponden, bv. "£2,76M" / "£2,83M". */
export function gbpAxis(value: number): string {
  return `£${compact(value)}`;
}

/** Verkort as-label voor euro's, bv. "€28k". */
export function eurAxis(value: number): string {
  return `€${compact(value)}`;
}

function compact(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000) return `${nf1.format(value / 1_000_000)}M`;
  if (abs >= 1_000) return `${nf0.format(value / 1_000)}k`;
  return nf0.format(value);
}

/** Tijd HH:MM in nl-NL, bv. "11:53". */
export function clock(date: Date): string {
  return new Intl.DateTimeFormat("nl-NL", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}
