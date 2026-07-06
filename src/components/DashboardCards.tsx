import type { Settings } from "../types";
import type { Stats } from "../lib/stats";
import { bmi, bmiCategory } from "../lib/stats";
import { fmtKg, fmtNum, fmtSignedKg, fmtDate } from "../lib/format";

interface Props {
  stats: Stats;
  settings: Settings;
}

function toneClass(n: number | null): string {
  if (n === null || n === 0) return "";
  return n < 0 ? "down" : "up";
}

export default function DashboardCards({ stats, settings }: Props) {
  const { current, currentDate, lastChange, totalChange, average } = stats;

  const toGoal =
    current !== null && settings.targetWeight !== null
      ? current - settings.targetWeight
      : null;

  const bmiVal =
    current !== null && settings.height ? bmi(current, settings.height) : null;
  const bmiCat = bmiVal !== null ? bmiCategory(bmiVal) : null;

  const cards: {
    label: string;
    value: string;
    sub?: string;
    tone?: string;
  }[] = [
    {
      label: "Huidig gewicht",
      value: current !== null ? fmtKg(current) : "—",
      sub: currentDate ? fmtDate(currentDate) : "nog geen meting",
    },
    {
      label: "Sinds vorige meting",
      value: lastChange !== null ? fmtSignedKg(lastChange) : "—",
      tone: toneClass(lastChange),
    },
    {
      label: "Totale verandering",
      value: totalChange !== null ? fmtSignedKg(totalChange) : "—",
      tone: toneClass(totalChange),
      sub: average !== null ? `gemiddeld ${fmtKg(average)}` : undefined,
    },
    settings.targetWeight !== null
      ? {
          label: "Nog tot streefgewicht",
          value: toGoal !== null ? fmtKg(Math.abs(toGoal)) : "—",
          sub:
            toGoal !== null
              ? toGoal <= 0
                ? "streef bereikt ✓"
                : `streef ${fmtKg(settings.targetWeight)}`
              : undefined,
          tone: toGoal !== null && toGoal <= 0 ? "down" : "",
        }
      : {
          label: "BMI",
          value: bmiVal !== null ? fmtNum(bmiVal, 1) : "—",
          sub: bmiCat?.label ?? "lengte instellen",
          tone: bmiCat ? (bmiCat.tone === "green" ? "down" : "up") : "",
        },
  ];

  // Als er zowel een streef als een lengte is, tonen we BMI als extra kaart.
  if (settings.targetWeight !== null && bmiVal !== null) {
    cards.push({
      label: "BMI",
      value: fmtNum(bmiVal, 1),
      sub: bmiCat?.label,
      tone: bmiCat ? (bmiCat.tone === "green" ? "down" : "up") : "",
    });
  }

  return (
    <div className="kpis">
      {cards.map((c) => (
        <div className="card kpi" key={c.label}>
          <p className="label">{c.label}</p>
          <div className={`value ${c.tone ?? ""}`}>{c.value}</div>
          {c.sub && <div className="sub">{c.sub}</div>}
        </div>
      ))}
    </div>
  );
}
