import type { Stats } from "../lib/stats";
import { fmtDate, fmtKg, fmtSignedKg } from "../lib/format";

interface Props {
  stats: Stats;
}

export default function Statistics({ stats }: Props) {
  if (stats.count === 0) return null;

  const items: { label: string; value: string; sub?: string }[] = [
    {
      label: "Laagste",
      value: stats.min ? fmtKg(stats.min.weight) : "—",
      sub: stats.min ? fmtDate(stats.min.date) : undefined,
    },
    {
      label: "Hoogste",
      value: stats.max ? fmtKg(stats.max.weight) : "—",
      sub: stats.max ? fmtDate(stats.max.date) : undefined,
    },
    {
      label: "Gemiddelde",
      value: stats.average !== null ? fmtKg(stats.average) : "—",
      sub: `over ${stats.count} metingen`,
    },
    {
      label: "Tempo",
      value: stats.weeklyRate !== null ? `${fmtSignedKg(stats.weeklyRate)}` : "—",
      sub: "per week",
    },
    {
      label: "Periode",
      value: `${stats.spanDays} dagen`,
      sub: `${stats.loggedDays} metingen`,
    },
    {
      label: "Huidige reeks",
      value: `${stats.streak} ${stats.streak === 1 ? "dag" : "dagen"}`,
      sub: "opeenvolgend gelogd",
    },
  ];

  return (
    <div className="card">
      <p className="section-label">Statistieken</p>
      <div className="stat-grid">
        {items.map((it) => (
          <div className="stat" key={it.label}>
            <div className="stat-label">{it.label}</div>
            <div className="stat-value mono">{it.value}</div>
            {it.sub && <div className="stat-sub">{it.sub}</div>}
          </div>
        ))}
      </div>
    </div>
  );
}
