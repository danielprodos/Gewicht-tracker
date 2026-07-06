import { useState } from "react";
import {
  loadCloudConfig,
  saveCloudConfig,
  signIn,
  signUp,
  signOut,
} from "../lib/cloud";

export type SyncStatus = "idle" | "syncing" | "synced" | "error" | "offline";

interface Props {
  user: string | null;
  status: SyncStatus;
  /** Bump zodat App de client opnieuw opbouwt en auth-subscription herstart. */
  onConfigChange: () => void;
}

const STATUS_LABEL: Record<SyncStatus, string> = {
  idle: "Niet gesynchroniseerd",
  syncing: "Synchroniseren…",
  synced: "Gesynchroniseerd ✓",
  error: "Sync-fout",
  offline: "Offline",
};

export default function CloudSync({ user, status, onConfigChange }: Props) {
  const existing = loadCloudConfig();
  const [showConfig, setShowConfig] = useState(!existing);
  const [url, setUrl] = useState(existing?.url ?? "");
  const [anonKey, setAnonKey] = useState(existing?.anonKey ?? "");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  function saveConfig() {
    if (!url.trim() || !anonKey.trim()) {
      setMsg("Vul zowel de Project-URL als de anon-key in.");
      return;
    }
    saveCloudConfig({ url: url.trim(), anonKey: anonKey.trim() });
    setMsg("Cloud-gegevens opgeslagen. Log nu in of maak een account.");
    setShowConfig(false);
    onConfigChange();
  }

  function clearConfig() {
    saveCloudConfig(null);
    setUrl("");
    setAnonKey("");
    setShowConfig(true);
    setMsg("Cloud-koppeling verwijderd (data blijft lokaal bewaard).");
    onConfigChange();
  }

  async function doAuth(kind: "in" | "up") {
    if (!email.trim() || !password) {
      setMsg("Vul e-mail en wachtwoord in.");
      return;
    }
    setBusy(true);
    setMsg(null);
    const res = kind === "in" ? await signIn(email.trim(), password) : await signUp(email.trim(), password);
    setBusy(false);
    setMsg(res.message);
    if (res.ok) setPassword("");
  }

  async function doSignOut() {
    await signOut();
    setMsg("Uitgelogd. Je data blijft lokaal beschikbaar op dit apparaat.");
  }

  const configured = !!existing;

  return (
    <div className="card cloud-sync">
      <div className="cloud-head">
        <p className="section-label" style={{ margin: 0 }}>
          Cloud-sync
        </p>
        {configured && <span className={`sync-badge ${status}`}>{STATUS_LABEL[status]}</span>}
      </div>

      {!configured && !showConfig && (
        <button className="btn" type="button" onClick={() => setShowConfig(true)}>
          Cloud-sync instellen
        </button>
      )}

      {showConfig && (
        <div className="cloud-config">
          <p className="muted cloud-intro">
            Koppel een gratis Supabase-project om je metingen op meerdere apparaten te
            synchroniseren. Deze gegevens vind je in je Supabase-project onder{" "}
            <strong>Project Settings → API</strong>.
          </p>
          <label className="field">
            <span>Project-URL</span>
            <input
              type="text"
              placeholder="https://xxxx.supabase.co"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </label>
          <label className="field">
            <span>Anon public key</span>
            <input
              type="text"
              placeholder="eyJhbGciOi…"
              value={anonKey}
              onChange={(e) => setAnonKey(e.target.value)}
            />
          </label>
          <div className="cloud-actions">
            <button className="btn primary" type="button" onClick={saveConfig}>
              Opslaan
            </button>
            {configured && (
              <button className="btn" type="button" onClick={() => setShowConfig(false)}>
                Annuleren
              </button>
            )}
          </div>
        </div>
      )}

      {configured && !showConfig && !user && (
        <div className="cloud-auth">
          <div className="cloud-auth-fields">
            <label className="field">
              <span>E-mail</span>
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>
            <label className="field">
              <span>Wachtwoord</span>
              <input
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>
          </div>
          <div className="cloud-actions">
            <button className="btn primary" type="button" disabled={busy} onClick={() => doAuth("in")}>
              Inloggen
            </button>
            <button className="btn" type="button" disabled={busy} onClick={() => doAuth("up")}>
              Account maken
            </button>
            <button className="btn" type="button" onClick={() => setShowConfig(true)}>
              Cloud-gegevens wijzigen
            </button>
          </div>
        </div>
      )}

      {configured && user && (
        <div className="cloud-loggedin">
          <p className="cloud-user">
            Ingelogd als <strong>{user}</strong>. Je metingen synchroniseren automatisch — log
            op een ander apparaat in met dezelfde link en hetzelfde account om ze daar te zien.
          </p>
          <div className="cloud-actions">
            <button className="btn" type="button" onClick={doSignOut}>
              Uitloggen
            </button>
            <button className="btn danger" type="button" onClick={clearConfig}>
              Cloud-koppeling verwijderen
            </button>
          </div>
        </div>
      )}

      {msg && <p className="cloud-msg">{msg}</p>}
    </div>
  );
}
