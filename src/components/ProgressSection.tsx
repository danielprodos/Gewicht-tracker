import type { Settings } from "../types";
import type { Stats } from "../lib/stats";
import { buildMilestones, progressFraction } from "../lib/stats";
import { fmtKg, fmtNum } from "../lib/format";

interface Props {
  stats: Stats;
  settings: Settings;
  /** Startgewicht: instelling of anders de eerste meting. */
  start: number | null;
}

export default function ProgressSection({ stats, settings, start }: Props) {
  const current = stats.current;
  const target = settings.targetWeight;

  if (current === null || target === null || start === null) {
    return (
      <div className="card">
        <p className="section-label">Voortgang naar streefgewicht</p>
        <p className="muted">
          Stel een streefgewicht in (en voer minstens één meting in) om je voortgang te
          volgen.
        </p>
      </div>
    );
  }

  const frac = progressFraction(start, target, current);
  const pct = Math.round(frac * 100);
  const milestones = buildMilestones(start, target, current, settings.milestones);
  const losing = target < start;
  const reachedCount = milestones.filter((m) => m.reached).length;

  return (
    <div className="card">
      <div className="progress-head">
        <p className="section-label" style={{ margin: 0 }}>
          Voortgang naar streefgewicht
        </p>
        <span className="scale mono">{fmtNum(pct, 0)}%</span>
      </div>

      <div className="track">
        <div
          className={`fill ${losing ? "down" : "up"}`}
          style={{ width: `${pct}%` }}
        />
        {milestones.map((m, i) => {
          const f = progressFraction(start, target, m.weight);
          return (
            <div
              key={i}
              className={`milestone ${m.reached ? "reached" : ""}`}
              style={{ left: `${f * 100}%` }}
              title={m.label}
            />
          );
        })}
      </div>

      <div className="progress-ends mono">
        <span>Start {fmtKg(start)}</span>
        <span>{fmtKg(current)}</span>
        <span>Streef {fmtKg(target)}</span>
      </div>

      <p className="progress-summary">
        {pct >= 100 ? (
          <strong>Streefgewicht bereikt 🎉</strong>
        ) : (
          <>
            Nog <strong>{fmtKg(Math.abs(current - target))}</strong> te gaan ·{" "}
            {reachedCount}/{milestones.length} tussendoelen gehaald
          </>
        )}
      </p>
    </div>
  );
}
