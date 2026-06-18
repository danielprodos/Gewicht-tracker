import { useCallback, useEffect, useRef, useState } from "react";
import { CONFIG } from "./config";
import { computeFee } from "./lib/fee";
import { parseCsv, type DayRow } from "./lib/parse";
import { StatusPill } from "./components/StatusPill";
import { LiveBar } from "./components/LiveBar";
import { Hero } from "./components/Hero";
import { KpiCards } from "./components/KpiCards";
import { ProgressBar } from "./components/ProgressBar";
import { FeeCurveChart } from "./components/FeeCurveChart";
import { FeeHistoryChart } from "./components/FeeHistoryChart";
import { ConfigPanel } from "./components/ConfigPanel";

export default function App() {
  const [rows, setRows] = useState<DayRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  // Onderscheid eerste load (volledige loader) van een achtergrond-refresh.
  const hasData = rows.length > 0;
  const inFlight = useRef(false);

  const fetchData = useCallback(async () => {
    if (inFlight.current) return;
    inFlight.current = true;
    setLoading(true);
    setError(null);
    try {
      // Cache-bust zodat we altijd de verse sheet krijgen.
      const url = `${CONFIG.csvUrl}&_=${Date.now()}`;
      const res = await fetch(url, { cache: "no-store" });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const text = await res.text();
      const parsed = parseCsv(text);
      if (parsed.length === 0) throw new Error("Geen geldige rijen in de sheet.");
      setRows(parsed);
      setLastUpdated(new Date());
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Onbekende fout bij het ophalen van de data."
      );
    } finally {
      setLoading(false);
      inFlight.current = false;
    }
  }, []);

  useEffect(() => {
    void fetchData();
    const id = setInterval(() => void fetchData(), CONFIG.refreshMs);
    return () => clearInterval(id);
  }, [fetchData]);

  // Eerste laadtoestand.
  if (loading && !hasData) {
    return (
      <div className="app">
        <div className="state">
          <div className="msg">Dashboard laden… live cijfers ophalen uit de Google Sheet.</div>
        </div>
      </div>
    );
  }

  // Fout zonder eerder geladen data.
  if (error && !hasData) {
    return (
      <div className="app">
        <div className="state">
          <div className="msg">
            <strong>Ophalen mislukt.</strong>
            <br />
            {error}
          </div>
          <button className="btn primary" onClick={() => void fetchData()}>
            Opnieuw proberen
          </button>
        </div>
      </div>
    );
  }

  const current = rows[rows.length - 1];
  const fee = computeFee(current.nett);

  return (
    <div className="app">
      <header className="header">
        <div>
          <p className="eyebrow">Performance fee · live stand</p>
          <h1 className="title">Lazy Susan dashboard</h1>
        </div>
        <StatusPill fee={fee} />
      </header>

      <LiveBar
        lastUpdated={lastUpdated}
        loading={loading}
        error={error}
        onRefresh={() => void fetchData()}
      />

      {error && hasData && (
        <div className="error-banner">
          <span>Laatste verversing mislukte ({error}). Getoonde cijfers kunnen verouderd zijn.</span>
          <button className="btn" onClick={() => void fetchData()}>
            Opnieuw proberen
          </button>
        </div>
      )}

      <Hero fee={fee} date={current.date} />

      <KpiCards current={current} />

      <ProgressBar nett={current.nett} fee={fee} />

      <div className="charts">
        <FeeCurveChart nett={current.nett} />
        <FeeHistoryChart rows={rows} />
      </div>

      <ConfigPanel />
    </div>
  );
}
