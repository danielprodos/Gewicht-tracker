import { CONFIG } from "../config";

export type FeeStatus = "above" | "below";

export interface FeeResult {
  /** Fee in ponden vóór omrekening. */
  feeGbp: number;
  /** Fee in euro's (feeGbp * fx). */
  feeEur: number;
  /** Netto minus drempel; mag negatief zijn. */
  nettAboveThreshold: number;
  /** "above" = boven/op drempel (fee actief), "below" = eronder. */
  status: FeeStatus;
  /** Bedrag (£) dat nog nodig is tot de drempel (>0 alleen als below). */
  toGo: number;
}

/**
 * Bereken de performance fee voor een gegeven netto-omzet (£).
 * Fee loopt over netto boven de drempel; alleen de fee wordt naar € omgerekend.
 */
export function computeFee(nett: number): FeeResult {
  const { threshold, feePct, fx } = CONFIG;
  const nettAboveThreshold = nett - threshold;
  const feeGbp = Math.max(0, (feePct / 100) * nettAboveThreshold);
  const feeEur = feeGbp * fx;
  const status: FeeStatus = nett >= threshold ? "above" : "below";
  const toGo = Math.max(0, threshold - nett);
  return { feeGbp, feeEur, nettAboveThreshold, status, toGo };
}

/** Fee (€) bij het netto target — referentiewaarde voor de KPI-kaart. */
export function feeAtTarget(): number {
  return computeFee(CONFIG.nettTarget).feeEur;
}
