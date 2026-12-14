"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type ThemeContextValue = {
  color: string;
  background: string;
  setColor: (color: string) => void;
  setBackground: (color: string) => void;
  saveColor: () => Promise<void>;
  saving: boolean;
  saved: boolean;
  error: string | null;
};

const DEFAULT_COLOR = "#65E6BD";
const DEFAULT_BACKGROUND = "#0c1421";
const THEME_CACHE_KEY = "relayos-theme";
const ThemeContext = createContext<ThemeContextValue | null>(null);

function isHex(value: unknown): value is string {
  return typeof value === "string" && /^#[0-9A-Fa-f]{6}$/.test(value);
}

function toRgb(hex: string) {
  const clean = hex.replace("#", "");
  return [0, 2, 4].map((index) => parseInt(clean.slice(index, index + 2), 16)).join(" ");
}

function applyTheme(color: string, background: string) {
  const root = document.documentElement;
  root.style.setProperty("--relay-accent", toRgb(color));
  root.style.setProperty("--relay-background", background);
  root.style.setProperty("--relay-sidebar-background", `color-mix(in srgb, ${background} 84%, #000000)`);
}

export function useWorkspaceTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useWorkspaceTheme must be used inside WorkspaceThemeProvider");
  return context;
}

export default function WorkspaceThemeProvider({ children }: { children: React.ReactNode }) {
  const [color, setColorState] = useState(DEFAULT_COLOR);
  const [background, setBackgroundState] = useState(DEFAULT_BACKGROUND);
  const [userId, setUserId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    // Apply the last saved appearance immediately, before waiting for Supabase.
    try {
      const raw = localStorage.getItem(THEME_CACHE_KEY);
      if (raw) {
        const cached = JSON.parse(raw) as { color?: unknown; background?: unknown };
        const cachedColor = isHex(cached.color) ? cached.color : DEFAULT_COLOR;
        const cachedBackground = isHex(cached.background) ? cached.background : DEFAULT_BACKGROUND;
        setColorState(cachedColor);
        setBackgroundState(cachedBackground);
        applyTheme(cachedColor, cachedBackground);
      }
    } catch {
      localStorage.removeItem(THEME_CACHE_KEY);
    }

    async function loadPreference() {
      try {
        const supabase = createClient();
        const { data: { user } } = await supabase.auth.getUser();
        if (!active) return;
        if (!user) {
          setReady(true);
          return;
        }

        setUserId(user.id);
        const { data } = await supabase
          .from("profiles")
          .select("dashboard_color, dashboard_background")
          .eq("id", user.id)
          .maybeSingle();

        if (!active) return;
        const nextColor = isHex(data?.dashboard_color) ? data.dashboard_color : DEFAULT_COLOR;
        const nextBackground = isHex(data?.dashboard_background) ? data.dashboard_background : DEFAULT_BACKGROUND;

        setColorState(nextColor);
        setBackgroundState(nextBackground);
        localStorage.setItem(THEME_CACHE_KEY, JSON.stringify({ color: nextColor, background: nextBackground }));
        applyTheme(nextColor, nextBackground);
      } catch {
        // Keep the cached theme if the network or profile lookup is temporarily unavailable.
      } finally {
        if (active) setReady(true);
      }
    }

    void loadPreference();
    return () => { active = false; };
  }, []);

  const setColor = useCallback((next: string) => {
    if (!isHex(next)) return;
    setColorState(next);
    setSaved(false);
    setError(null);
  }, []);

  const setBackground = useCallback((next: string) => {
    if (!isHex(next)) return;
    setBackgroundState(next);
    setSaved(false);
    setError(null);
  }, []);

  const saveColor = useCallback(async () => {
    if (!userId) {
      setError("Please sign in again before saving your appearance.");
      return;
    }
    setSaving(true);
    setSaved(false);
    setError(null);
    const supabase = createClient();
    const { error: updateError } = await supabase.from("profiles").update({
      dashboard_color: color,
      dashboard_background: background
    }).eq("id", userId);
    setSaving(false);
    if (updateError) {
      setError("Your appearance could not be saved. Please try again.");
      return;
    }
    localStorage.setItem(THEME_CACHE_KEY, JSON.stringify({ color, background }));
    applyTheme(color, background);
    setSaved(true);
  }, [background, color, userId]);

  const value = useMemo(() => ({ color, background, setColor, setBackground, saveColor, saving, saved, error }), [color, background, setColor, setBackground, saveColor, saving, saved, error]);

  return (
    <ThemeContext.Provider value={value}>
      <div className="min-h-screen" style={{ visibility: ready ? "visible" : "hidden" }}>
        {children}
      </div>
    </ThemeContext.Provider>
  );
}
