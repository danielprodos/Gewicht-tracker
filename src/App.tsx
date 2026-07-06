import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AppData, Entry, Settings } from "./types";
import { loadData, saveData } from "./lib/storage";
import { computeStats } from "./lib/stats";
import {
  isCloudConfigured,
  mergeAppData,
  onAuthChange,
  pullData,
  pushData,
} from "./lib/cloud";
import EntryForm from "./components/EntryForm";
import DashboardCards from "./components/DashboardCards";
import WeightChart from "./components/WeightChart";
import ProgressSection from "./components/ProgressSection";
import HistoryTable from "./components/HistoryTable";
import Statistics from "./components/Statistics";
import CalendarView from "./components/CalendarView";
import SettingsPanel from "./components/SettingsPanel";
import CloudSync, { type SyncStatus } from "./components/CloudSync";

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

export default function App() {
  const [data, setData] = useState<AppData>(() => loadData());
  const [prefillDate, setPrefillDate] = useState<string | null>(null);
  const [showSettings, setShowSettings] = useState(false);

  // Cloud-sync state.
  const [user, setUser] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("idle");
  const [cloudTick, setCloudTick] = useState(0); // bump = client/subscription herstarten
  const dataRef = useRef(data);
  const pullDoneRef = useRef(false); // pas pushen nadat de cloud-data is opgehaald

  const { entries, settings } = data;

  // Persist lokaal bij elke wijziging.
  useEffect(() => {
    saveData(data);
    dataRef.current = data;
  }, [data]);

  // Thema toepassen op <html>.
  useEffect(() => {
    document.documentElement.dataset.theme = settings.theme;
  }, [settings.theme]);

  // Auth-subscription + initiële cloud-pull.
  useEffect(() => {
    if (!isCloudConfigured()) {
      setUser(null);
      setSyncStatus("offline");
      pullDoneRef.current = false;
      return;
    }
    setSyncStatus("idle");
    let active = true;

    const handle = async (email: string | null) => {
      if (!active) return;
      if (!email) {
        setUser(null);
        pullDoneRef.current = false;
        setSyncStatus("idle");
        return;
      }
      setUser(email);
      pullDoneRef.current = false;
      setSyncStatus("syncing");
      try {
        const remote = await pullData();
        if (!active) return;
        // Merge zodat lokale metingen niet verloren gaan bij het koppelen.
        setData(remote ? mergeAppData(dataRef.current, remote) : { ...dataRef.current });
        pullDoneRef.current = true;
        setSyncStatus("synced");
      } catch {
        if (active) setSyncStatus("error");
      }
    };

    const unsub = onAuthChange(handle);
    return () => {
      active = false;
      unsub();
    };
  }, [cloudTick]);

  // Push naar de cloud bij elke wijziging (na de initiële pull), gedebounced.
  useEffect(() => {
    if (!user || !pullDoneRef.current) return;
    setSyncStatus("syncing");
    const t = window.setTimeout(() => {
      pushData(dataRef.current)
        .then(() => setSyncStatus("synced"))
        .catch(() => setSyncStatus("error"));
    }, 1000);
    return () => window.clearTimeout(t);
  }, [data, user]);

  const stats = useMemo(() => computeStats(entries), [entries]);

  const start = settings.startWeight ?? (entries.length ? entries[0].weight : null);
  const colors = settings.theme === "dark" ? DARK_COLORS : LIGHT_COLORS;

  const saveEntry = useCallback((entry: Entry) => {
    setData((d) => {
      const others = d.entries.filter((e) => e.date !== entry.date);
      const next = [...others, entry].sort((a, b) => a.date.localeCompare(b.date));
      return { ...d, entries: next };
    });
  }, []);

  const deleteEntry = useCallback((date: string) => {
    setData((d) => ({ ...d, entries: d.entries.filter((e) => e.date !== date) }));
  }, []);

  const patchSettings = useCallback((patch: Partial<Settings>) => {
    setData((d) => ({ ...d, settings: { ...d.settings, ...patch } }));
  }, []);

  const importEntries = useCallback((incoming: Entry[], mode: "merge" | "replace") => {
    setData((d) => {
      const map = new Map<string, Entry>();
      if (mode === "merge") for (const e of d.entries) map.set(e.date, e);
      for (const e of incoming) map.set(e.date, e); // import wint bij dubbele datum
      const next = [...map.values()].sort((a, b) => a.date.localeCompare(b.date));
      return { ...d, entries: next };
    });
  }, []);

  const restore = useCallback((restored: AppData) => setData(restored), []);
  const clearAll = useCallback(
    () => setData((d) => ({ entries: [], settings: d.settings })),
    [],
  );

  const editEntry = useCallback((date: string) => {
    setPrefillDate(date);
    document.getElementById("invoer")?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const toggleTheme = () =>
    patchSettings({ theme: settings.theme === "dark" ? "light" : "dark" });

  return (
    <div className="app">
      <header className="header">
        <div>
          <p className="eyebrow">Persoonlijke voortgang</p>
          <h1 className="title">Gewicht-tracker</h1>
        </div>
        <div className="header-actions">
          {user && <span className={`sync-badge ${syncStatus}`}>{syncStatus === "syncing" ? "Synchroniseren…" : syncStatus === "synced" ? "Gesynct ✓" : syncStatus === "error" ? "Sync-fout" : ""}</span>}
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

      {showSettings && (
        <>
          <CloudSync
            user={user}
            status={syncStatus}
            onConfigChange={() => setCloudTick((t) => t + 1)}
          />
          <SettingsPanel
            data={data}
            settings={settings}
            currentWeight={stats.current}
            onChange={patchSettings}
            onImportEntries={importEntries}
            onRestore={restore}
            onClearAll={clearAll}
          />
        </>
      )}

      <div id="invoer">
        <EntryForm entries={entries} onSave={saveEntry} prefillDate={prefillDate} />
      </div>

      <DashboardCards stats={stats} settings={settings} />

      <ProgressSection stats={stats} settings={settings} start={start} />

      <WeightChart entries={entries} settings={settings} colors={colors} />

      <div className="two-col">
        <Statistics stats={stats} />
        <CalendarView entries={entries} onPick={editEntry} />
      </div>

      <HistoryTable entries={entries} onDelete={deleteEntry} onEdit={editEntry} />

      <footer className="footer muted">
        {user
          ? "Je metingen synchroniseren via de cloud — log op elk apparaat in met hetzelfde account."
          : "Gegevens staan lokaal in je browser. Zet cloud-sync aan via Instellingen om ze op meerdere apparaten te gebruiken, of maak een back-up."}
      </footer>
    </div>
  );
}
