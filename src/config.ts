// =============================================================================
// CONFIG — pas hier de databron, targets, drempel en fee-parameters aan.
// Dit is de enige plek waar je deze waarden hoeft te wijzigen.
// =============================================================================

export const CONFIG = {
  // Live databron: gepubliceerde Google Sheet (tabblad "Dagstanden") als CSV.
  csvUrl:
    "https://docs.google.com/spreadsheets/d/e/2PACX-1vQ0ZWxB4zAjQxBIwsWqxeyFb2gqAafsRuF0lsSU6CQTo7RM-8bpH3HyZDlKpKI806rdNj4F8ned_PTz/pub?gid=1816892415&single=true&output=csv",

  // Fee-model (exact — niet wijzigen tenzij het contract verandert).
  grossTarget: 3995836.88, // £ — alleen ter referentie
  nettTarget: 3329864.24, // £
  threshold: 2830384.6, // £  (= 85% van nettTarget; eerste fee vanaf hier)
  feePct: 5, // % over netto boven de drempel
  fx: 1.15, // £ -> € ; ALLEEN de fee wordt omgerekend

  // Auto-refresh interval (ms).
  refreshMs: 5 * 60 * 1000, // 5 minuten

  // Kleurenpalet.
  colors: {
    ink: "#10151C",
    inkSoft: "#56636F",
    paper: "#EEF1F4",
    card: "#FFFFFF",
    line: "#DDE3E9",
    accent: "#2536C9",
    green: "#0F8A5A",
    amber: "#B6770F",
    red: "#C23B3B",
  },
} as const;
