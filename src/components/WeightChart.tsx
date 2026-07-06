import { useMemo, useState } from "react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  Legend,
} from "recharts";
import type { Entry, Settings } from "../types";
import { RANGES, filterByRange, toChartPoints, type RangeKey } from "../lib/stats";
import { fmtDate, fmtKg } from "../lib/format";

interface Props {
  entries: Entry[];
  settings: Settings;
  colors: { line: string; avg: string; target: string; grid: string; text: string };
}

export default function WeightChart({ entries, settings, colors }: Props) {
  const [range, setRange] = useState<RangeKey>("30d");
  const [showAvg, setShowAvg] = useState(true);

  const data = useMemo(() => {
    const filtered = filterByRange(entries, range);
    return toChartPoints(filtered, 7);
  }, [entries, range]);

  const domain = useMemo<[number, number]>(() => {
    const vals = data.map((d) => d.weight);
    if (settings.targetWeight !== null) vals.push(settings.targetWeight);
    if (vals.length === 0) return [0, 100];
    const min = Math.min(...vals);
    const max = Math.max(...vals);
    const pad = Math.max(0.5, (max - min) * 0.12);
    return [Math.floor(min - pad), Math.ceil(max + pad)];
  }, [data, settings.targetWeight]);

  return (
    <div className="card chart-card">
      <div className="chart-head">
        <p className="section-label">Verloop</p>
        <div className="chart-controls">
          <label className="toggle-avg">
            <input
              type="checkbox"
              checked={showAvg}
              onChange={(e) => setShowAvg(e.target.checked)}
            />
            7-daags gem.
          </label>
          <div className="range-tabs">
            {RANGES.map((r) => (
              <button
                key={r.key}
                className={`range-tab ${range === r.key ? "active" : ""}`}
                onClick={() => setRange(r.key)}
                type="button"
              >
                {r.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {data.length === 0 ? (
        <div className="chart-empty">Nog geen metingen in dit bereik.</div>
      ) : (
        <ResponsiveContainer width="100%" height={300}>
          <LineChart data={data} margin={{ top: 8, right: 12, bottom: 4, left: -8 }}>
            <CartesianGrid stroke={colors.grid} strokeDasharray="3 3" vertical={false} />
            <XAxis
              dataKey="date"
              tickFormatter={(d) => fmtDate(d)}
              tick={{ fontSize: 11, fill: colors.text }}
              stroke={colors.grid}
              minTickGap={28}
            />
            <YAxis
              domain={domain}
              tick={{ fontSize: 11, fill: colors.text }}
              stroke={colors.grid}
              width={44}
              tickFormatter={(v) => `${v}`}
            />
            <Tooltip
              formatter={(v: number, name: string) => [fmtKg(v), name]}
              labelFormatter={(d) => fmtDate(String(d), true)}
              contentStyle={{
                background: colors.line === "#fff" ? "#222" : undefined,
                border: `1px solid ${colors.grid}`,
                borderRadius: 8,
                fontSize: 12,
              }}
            />
            <Legend wrapperStyle={{ fontSize: 12 }} />
            {settings.targetWeight !== null && (
              <ReferenceLine
                y={settings.targetWeight}
                stroke={colors.target}
                strokeDasharray="5 4"
                label={{
                  value: `streef ${settings.targetWeight} kg`,
                  position: "insideTopRight",
                  fontSize: 11,
                  fill: colors.target,
                }}
              />
            )}
            <Line
              type="monotone"
              dataKey="weight"
              name="Gewicht"
              stroke={colors.line}
              strokeWidth={2}
              dot={{ r: 2.5 }}
              activeDot={{ r: 5 }}
              connectNulls
            />
            {showAvg && (
              <Line
                type="monotone"
                dataKey="avg"
                name="7-daags gem."
                stroke={colors.avg}
                strokeWidth={2}
                strokeDasharray="4 3"
                dot={false}
                connectNulls
              />
            )}
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
