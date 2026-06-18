import {
  ComposedChart,
  Line,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from "recharts";
import { CONFIG } from "../config";
import { computeFee } from "../lib/fee";
import { eur, eurAxis, gbp, gbpAxis } from "../lib/format";

/**
 * Fee (€) per niveau van netto-omzet, over een bereik rond drempel -> target.
 * Referentielijnen op drempel en target; los punt op de huidige stand.
 */
export function FeeCurveChart({ nett }: { nett: number }) {
  const { threshold, nettTarget, colors } = CONFIG;

  // Bereik: iets vóór de drempel tot iets voorbij target, en de huidige stand
  // moet altijd binnen het bereik vallen.
  const span = nettTarget - threshold;
  const min = Math.min(threshold - span * 0.25, nett);
  const max = Math.max(nettTarget + span * 0.1, nett);

  const STEPS = 60;
  const data = Array.from({ length: STEPS + 1 }, (_, i) => {
    const x = min + ((max - min) * i) / STEPS;
    return { nett: x, fee: computeFee(x).feeEur };
  });

  const currentPoint = [{ nett, fee: computeFee(nett).feeEur }];

  return (
    <div className="card chart-card">
      <p className="section-label">Fee (€) per niveau van netto-omzet</p>
      <ResponsiveContainer width="100%" height={260}>
        <ComposedChart data={data} margin={{ top: 8, right: 16, bottom: 4, left: 4 }}>
          <CartesianGrid stroke={colors.line} vertical={false} />
          <XAxis
            type="number"
            dataKey="nett"
            domain={[min, max]}
            tickFormatter={gbpAxis}
            tick={{ fontSize: 11, fontFamily: "IBM Plex Mono", fill: colors.inkSoft }}
            stroke={colors.line}
          />
          <YAxis
            tickFormatter={eurAxis}
            tick={{ fontSize: 11, fontFamily: "IBM Plex Mono", fill: colors.inkSoft }}
            stroke={colors.line}
            width={48}
          />
          <Tooltip
            formatter={(v: number) => [eur(v), "Fee"]}
            labelFormatter={(v: number) => gbp(v)}
            contentStyle={{ fontFamily: "IBM Plex Mono", fontSize: 12 }}
          />
          <ReferenceLine
            x={threshold}
            stroke={colors.ink}
            strokeDasharray="4 4"
            label={{ value: "drempel", position: "top", fontSize: 11, fill: colors.inkSoft }}
          />
          <ReferenceLine
            x={nettTarget}
            stroke={colors.accent}
            strokeDasharray="4 4"
            label={{ value: "target", position: "top", fontSize: 11, fill: colors.accent }}
          />
          <Line
            type="monotone"
            dataKey="fee"
            stroke={colors.accent}
            strokeWidth={2}
            dot={false}
            isAnimationActive={false}
          />
          <Scatter data={currentPoint} dataKey="fee" fill={colors.green} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
