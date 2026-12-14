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
const ThemeContext = createContext<ThemeContextValue | null>(null);

function toRgb(hex: string) {
  const clean = hex.replace("#", "");
  return [0, 2, 4].map((index) => parseInt(clean.slice(index, index + 2), 16)).join(" ");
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
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const supabase = createClient();
    async function loadPreference() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!active || !user) return;
      setUserId(user.id);
      const { data } = await supabase.from("profiles").select("dashboard_color, dashboard_background").eq("id", user.id).maybeSingle();
      if (!active || !data) return;
      if (data.dashboard_color && /^#[0-9A-Fa-f]{6}$/.test(data.dashboard_color)) setColorState(data.dashboard_color);
      if (data.dashboard_background && /^#[0-9A-Fa-f]{6}$/.test(data.dashboard_background)) setBackgroundState(data.dashboard_background);
    }
    void loadPreference();
    return () => { active = false; };
  }, []);

  const setColor = useCallback((next: string) => {
    if (!/^#[0-9A-Fa-f]{6}$/.test(next)) return;
    setColorState(next);
    setSaved(false);
    setError(null);
  }, []);

  const setBackground = useCallback((next: string) => {
    if (!/^#[0-9A-Fa-f]{6}$/.test(next)) return;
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
    setSaved(true);
  }, [background, color, userId]);

  const value = useMemo(() => ({ color, background, setColor, setBackground, saveColor, saving, saved, error }), [color, background, setColor, setBackground, saveColor, saving, saved, error]);
  return (
    <ThemeContext.Provider value={value}>
      <div
        style={{
          ["--relay-accent" as string]: toRgb(color),
          ["--relay-background" as string]: background,
          ["--relay-sidebar-background" as string]: `color-mix(in srgb, ${background} 84%, #000000)`
        } as React.CSSProperties}
        className="min-h-screen"
      >
        {children}
      </div>
    </ThemeContext.Provider>
  );
}
