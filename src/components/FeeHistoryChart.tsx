import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { CONFIG } from "../config";
import { eur, eurAxis } from "../lib/format";
import type { DayRow } from "../lib/parse";

/** Fee (€) per datum, opgebouwd uit alle rijen in de sheet. */
export function FeeHistoryChart({ rows }: { rows: DayRow[] }) {
  const { colors } = CONFIG;
  const data = rows.map((r) => ({ date: r.date.slice(5), fee: r.feeEur }));

  return (
    <div className="card chart-card">
      <p className="section-label">Fee-verloop over de dagen</p>
      <ResponsiveContainer width="100%" height={260}>
        <LineChart data={data} margin={{ top: 8, right: 16, bottom: 4, left: 4 }}>
          <CartesianGrid stroke={colors.line} vertical={false} />
          <XAxis
            dataKey="date"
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
            contentStyle={{ fontFamily: "IBM Plex Mono", fontSize: 12 }}
          />
          <Line
            type="monotone"
            dataKey="fee"
            stroke={colors.green}
            strokeWidth={2}
            dot={{ r: 3, fill: colors.green }}
            isAnimationActive={false}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
