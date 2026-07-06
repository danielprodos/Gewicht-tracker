import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { AppData, Entry } from "../types";
import { BUILTIN_SUPABASE_ANON_KEY, BUILTIN_SUPABASE_URL } from "../cloudConfig";
import { DEFAULT_SETTINGS } from "./storage";

const CFG_KEY = "gewicht-tracker/cloud";
const TABLE = "user_data";

export interface CloudConfig {
  url: string;
  anonKey: string;
}

/** Config uit localStorage (per apparaat), anders de ingebouwde constanten. */
export function loadCloudConfig(): CloudConfig | null {
  try {
    const raw = localStorage.getItem(CFG_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<CloudConfig>;
      if (parsed.url && parsed.anonKey) return { url: parsed.url, anonKey: parsed.anonKey };
    }
  } catch {
    /* negeren */
  }
  if (BUILTIN_SUPABASE_URL && BUILTIN_SUPABASE_ANON_KEY) {
    return { url: BUILTIN_SUPABASE_URL, anonKey: BUILTIN_SUPABASE_ANON_KEY };
  }
  return null;
}

export function saveCloudConfig(cfg: CloudConfig | null): void {
  try {
    if (cfg) localStorage.setItem(CFG_KEY, JSON.stringify(cfg));
    else localStorage.removeItem(CFG_KEY);
  } catch {
    /* negeren */
  }
}

export function isCloudConfigured(): boolean {
  return loadCloudConfig() !== null;
}

// ---- Client (lazy, herbouwd als config wijzigt) ----

let client: SupabaseClient | null = null;
let clientKey = "";

export function getClient(): SupabaseClient | null {
  const cfg = loadCloudConfig();
  if (!cfg) {
    client = null;
    clientKey = "";
    return null;
  }
  const key = `${cfg.url}|${cfg.anonKey}`;
  if (!client || clientKey !== key) {
    client = createClient(cfg.url, cfg.anonKey, {
      auth: { persistSession: true, autoRefreshToken: true, storageKey: "gewicht-tracker/auth" },
    });
    clientKey = key;
  }
  return client;
}

// ---- Auth ----

export async function currentEmail(): Promise<string | null> {
  const c = getClient();
  if (!c) return null;
  const { data } = await c.auth.getSession();
  return data.session?.user?.email ?? null;
}

export interface AuthResult {
  ok: boolean;
  message: string;
}

export async function signIn(email: string, password: string): Promise<AuthResult> {
  const c = getClient();
  if (!c) return { ok: false, message: "Cloud niet geconfigureerd." };
  const { error } = await c.auth.signInWithPassword({ email, password });
  if (error) return { ok: false, message: error.message };
  return { ok: true, message: "Ingelogd." };
}

export async function signUp(email: string, password: string): Promise<AuthResult> {
  const c = getClient();
  if (!c) return { ok: false, message: "Cloud niet geconfigureerd." };
  const { data, error } = await c.auth.signUp({ email, password });
  if (error) return { ok: false, message: error.message };
  if (!data.session) {
    return {
      ok: true,
      message: "Account aangemaakt — bevestig eerst je e-mail en log daarna in.",
    };
  }
  return { ok: true, message: "Account aangemaakt en ingelogd." };
}

export async function signOut(): Promise<void> {
  const c = getClient();
  if (c) await c.auth.signOut();
}

export function onAuthChange(cb: (email: string | null) => void): () => void {
  const c = getClient();
  if (!c) return () => {};
  const { data } = c.auth.onAuthStateChange((_event, session) => {
    cb(session?.user?.email ?? null);
  });
  return () => data.subscription.unsubscribe();
}

// ---- Data pull/push ----

export async function pullData(): Promise<AppData | null> {
  const c = getClient();
  if (!c) return null;
  const { data: userData } = await c.auth.getUser();
  const user = userData.user;
  if (!user) return null;
  const { data, error } = await c
    .from(TABLE)
    .select("data")
    .eq("user_id", user.id)
    .maybeSingle();
  if (error) throw error;
  return (data?.data as AppData | undefined) ?? null;
}

export async function pushData(appData: AppData): Promise<void> {
  const c = getClient();
  if (!c) return;
  const { data: userData } = await c.auth.getUser();
  const user = userData.user;
  if (!user) return;
  const { error } = await c.from(TABLE).upsert({
    user_id: user.id,
    data: appData,
    updated_at: new Date().toISOString(),
  });
  if (error) throw error;
}

/** Voeg lokale en cloud-data samen zodat er niets verloren gaat bij het koppelen. */
export function mergeAppData(local: AppData, remote: AppData): AppData {
  const map = new Map<string, Entry>();
  for (const e of local.entries) map.set(e.date, e);
  for (const e of remote.entries) map.set(e.date, e); // cloud wint bij dubbele datum
  const entries = [...map.values()].sort((a, b) => a.date.localeCompare(b.date));
  return {
    entries,
    // Cloud-instellingen zijn leidend, maar het thema is een apparaat-voorkeur.
    settings: { ...DEFAULT_SETTINGS, ...remote.settings, theme: local.settings.theme },
  };
}
