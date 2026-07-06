import { useMemo, useState } from "react";
import type { Entry } from "../types";
import { fmtNum, parseISO, toISO, todayISO } from "../lib/format";

interface Props {
  entries: Entry[];
  onPick: (date: string) => void;
}

const WEEKDAYS = ["ma", "di", "wo", "do", "vr", "za", "zo"];
const MONTHS = [
  "januari", "februari", "maart", "april", "mei", "juni",
  "juli", "augustus", "september", "oktober", "november", "december",
];

export default function CalendarView({ entries, onPick }: Props) {
  const initial = entries.length
    ? parseISO(entries[entries.length - 1].date)!
    : parseISO(todayISO())!;
  const [year, setYear] = useState(initial.getFullYear());
  const [month, setMonth] = useState(initial.getMonth()); // 0-based

  const byDate = useMemo(() => {
    const m = new Map<string, Entry>();
    for (const e of entries) m.set(e.date, e);
    return m;
  }, [entries]);

  const cells = useMemo(() => {
    const first = new Date(year, month, 1);
    const startOffset = (first.getDay() + 6) % 7; // maandag = 0
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const out: (string | null)[] = [];
    for (let i = 0; i < startOffset; i++) out.push(null);
    for (let d = 1; d <= daysInMonth; d++) out.push(toISO(new Date(year, month, d)));
    while (out.length % 7 !== 0) out.push(null);
    return out;
  }, [year, month]);

  function shift(delta: number) {
    const d = new Date(year, month + delta, 1);
    setYear(d.getFullYear());
    setMonth(d.getMonth());
  }

  const today = todayISO();

  return (
    <div className="card">
      <div className="cal-head">
        <p className="section-label" style={{ margin: 0 }}>
          Kalender
        </p>
        <div className="cal-nav">
          <button className="btn" type="button" onClick={() => shift(-1)} aria-label="Vorige maand">
            ‹
          </button>
          <span className="cal-title">
            {MONTHS[month]} {year}
          </span>
          <button className="btn" type="button" onClick={() => shift(1)} aria-label="Volgende maand">
            ›
          </button>
        </div>
      </div>

      <div className="cal-grid">
        {WEEKDAYS.map((w) => (
          <div className="cal-dow" key={w}>
            {w}
          </div>
        ))}
        {cells.map((iso, i) => {
          if (!iso) return <div className="cal-cell empty" key={`e${i}`} />;
          const entry = byDate.get(iso);
          const day = Number(iso.slice(8, 10));
          return (
            <button
              type="button"
              key={iso}
              className={`cal-cell ${entry ? "has" : ""} ${iso === today ? "today" : ""}`}
              onClick={() => onPick(iso)}
              title={entry ? `${fmtNum(entry.weight)} kg` : "Meting toevoegen"}
            >
              <span className="cal-day">{day}</span>
              {entry && <span className="cal-weight mono">{fmtNum(entry.weight)}</span>}
            </button>
          );
        })}
      </div>
      <p className="cal-legend muted">Klik op een dag om die datum in het invoerformulier te laden.</p>
    </div>
  );
}
