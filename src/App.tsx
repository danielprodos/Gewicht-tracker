import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Entry, Settings } from "./types";
import { loadData, saveData } from "./lib/storage";
import { computeStats } from "./lib/stats";
import { fetchSheetEntries } from "./lib/sheet";
import DashboardCards from "./components/DashboardCards";
import WeightChart from "./components/WeightChart";
import ProgressSection from "./components/ProgressSection";
import HistoryTable from "./components/HistoryTable";
import Statistics from "./components/Statistics";
import CalendarView from "./components/CalendarView";
import SettingsPanel from "./components/SettingsPanel";
import LiveBar, { type SourceStatus } from "./components/LiveBar";

const LIGHT_COLORS = {
  line: "#2536c9",
  avg: "#b6770f",
  target: "#0f8a5a",
  grid: "#dde3e9",
  text: "#56636f",
};
const DARK_COLORS = {
  line: "#7c8cff",
  avg: "#e0a94a",
  target: "#4ad99a",
  grid: "#2a323d",
  text: "#98a4b2",
};

const REFRESH_MS = 5 * 60 * 1000; // elke 5 minuten automatisch verversen

export default function App() {
  const initial = loadData();
  const [entries, setEntries] = useState<Entry[]>(initial.entries);
  const [settings, setSettings] = useState<Settings>(initial.settings);
  const [showSettings, setShowSettings] = useState(false);

  const [status, setStatus] = useState<SourceStatus>("idle");
  const [note, setNote] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  // Persist lokaal (cache + instellingen).
  useEffect(() => {
    saveData({ entries, settings });
  }, [entries, settings]);

  // Thema toepassen op <html>.
  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
  }, [settings.theme]);

  const sheetUrl = settings.sheetUrl;

  const refresh = useCallback(async () => {
    if (!sheetUrl) {
      setStatus("idle");
      return;
    }
    setStatus("loading");
    setNote(null);
    const res = await fetchSheetEntries(sheetUrl);
    if (res.error && res.entries.length === 0) {
      setStatus("error");
      setNote(res.error);
      return;
    }
    setEntries(res.entries);
    setLastUpdated(new Date());
    setStatus("ok");
    setNote(res.skipped ? `${res.skipped} rijen overgeslagen` : null);
  }, [sheetUrl]);

  // Ophalen bij start én wanneer de sheet-URL wijzigt.
  useEffect(() => {
    void refresh();
  }, [refresh]);

  // Automatisch verversen.
  const refreshRef = useRef(refresh);
  refreshRef.current = refresh;
  useEffect(() => {
    if (!sheetUrl) return;
    const id = window.setInterval(() => void refreshRef.current(), REFRESH_MS);
    return () => window.clearInterval(id);
  }, [sheetUrl]);

  const stats = useMemo(() => computeStats(entries), [entries]);
  const start = settings.startWeight ?? (entries.length ? entries[0].weight : null);
  const colors = settings.theme === "dark" ? DARK_COLORS : LIGHT_COLORS;

  const patchSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((s) => ({ ...s, ...patch }));
  }, []);

  const toggleTheme = () =>
    patchSettings({ theme: settings.theme === "dark" ? "light" : "dark" });

  const hasData = entries.length > 0;

  return (
    <div className="app">
      <header className="header">
        <div>
          <p className="eyebrow">Persoonlijke voortgang</p>
          <h1 className="title">Gewicht-tracker</h1>
        </div>
        <div className="header-actions">
          <button className="btn" type="button" onClick={toggleTheme} aria-label="Thema wisselen">
            {settings.theme === "dark" ? "☀︎ Licht" : "☾ Donker"}
          </button>
          <button
            className={`btn ${showSettings ? "primary" : ""}`}
            type="button"
            onClick={() => setShowSettings((s) => !s)}
          >
            ⚙ Instellingen
          </button>
        </div>
      </header>

      <LiveBar
        status={status}
        hasSheet={!!sheetUrl}
        lastUpdated={lastUpdated}
        count={entries.length}
        note={note}
        onRefresh={() => void refresh()}
        onOpenSettings={() => setShowSettings(true)}
      />

      {showSettings && (
        <SettingsPanel
          settings={settings}
          entries={entries}
          currentWeight={stats.current}
          onChange={patchSettings}
        />
      )}

      {!hasData ? (
        <div className="card empty-state">
          <p className="section-label">Aan de slag</p>
          <p className="muted">
            {sheetUrl
              ? "Er zijn nog geen metingen geladen uit de sheet. Controleer de kolommen 'Datum' en 'Gewicht', of ververs."
              : "Koppel een Google Sheet met kolommen 'Datum' en 'Gewicht' via ⚙ Instellingen. De app leest je metingen daar automatisch uit."}
          </p>
        </div>
      ) : (
        <>
          <DashboardCards stats={stats} settings={settings} />
          <ProgressSection stats={stats} settings={settings} start={start} />
          <WeightChart entries={entries} settings={settings} colors={colors} />
          <div className="two-col">
            <Statistics stats={stats} />
            <CalendarView entries={entries} />
          </div>
          <HistoryTable entries={entries} />
        </>
      )}

      <footer className="footer muted">
        Databron: Google Sheet. Wijzig je gewichten in de sheet — de app ververst automatisch
        (elke 5 min) en op elk apparaat dat dezelfde link gebruikt.
      </footer>
    </div>
  );
}
