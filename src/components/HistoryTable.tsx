import { useMemo, useState } from "react";
import type { Entry } from "../types";
import { fmtDate, fmtKg, fmtSignedKg } from "../lib/format";

interface Props {
  entries: Entry[];
  onDelete: (date: string) => void;
  onEdit: (date: string) => void;
}

const PAGE = 12;

export default function HistoryTable({ entries, onDelete, onEdit }: Props) {
  const [limit, setLimit] = useState(PAGE);

  // Nieuwste eerst, met verschil t.o.v. de vorige (oudere) meting.
  const rows = useMemo(() => {
    return entries
      .map((e, i) => ({
        ...e,
        diff: i > 0 ? e.weight - entries[i - 1].weight : null,
      }))
      .reverse();
  }, [entries]);

  const shown = rows.slice(0, limit);

  if (entries.length === 0) {
    return (
      <div className="card">
        <p className="section-label">Geschiedenis</p>
        <p className="muted">Nog geen metingen ingevoerd.</p>
      </div>
    );
  }

  return (
    <div className="card">
      <p className="section-label">Geschiedenis · {entries.length} metingen</p>
      <div className="table-wrap">
        <table className="history">
          <thead>
            <tr>
              <th>Datum</th>
              <th className="num">Gewicht</th>
              <th className="num">Δ</th>
              <th>Notitie</th>
              <th className="actions-col"></th>
            </tr>
          </thead>
          <tbody>
            {shown.map((r) => (
              <tr key={r.date}>
                <td>{fmtDate(r.date)}</td>
                <td className="num mono">{fmtKg(r.weight)}</td>
                <td
                  className={`num mono ${
                    r.diff === null ? "" : r.diff < 0 ? "down" : r.diff > 0 ? "up" : ""
                  }`}
                >
                  {r.diff === null ? "—" : fmtSignedKg(r.diff)}
                </td>
                <td className="note-cell">{r.note ?? ""}</td>
                <td className="actions-col">
                  <button className="link-btn" onClick={() => onEdit(r.date)} type="button">
                    bewerk
                  </button>
                  <button
                    className="link-btn danger"
                    onClick={() => {
                      if (confirm(`Meting van ${fmtDate(r.date, true)} verwijderen?`))
                        onDelete(r.date);
                    }}
                    type="button"
                  >
                    wis
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {limit < rows.length && (
        <button className="btn more-btn" onClick={() => setLimit((l) => l + PAGE)} type="button">
          Meer tonen ({rows.length - limit})
        </button>
      )}
    </div>
  );
}
