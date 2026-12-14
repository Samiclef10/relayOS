"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type ThemeContextValue = {
  color: string;
  setColor: (color: string) => void;
  saveColor: () => Promise<void>;
  saving: boolean;
  saved: boolean;
  error: string | null;
};

const DEFAULT_COLOR = "#65E6BD";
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
      const { data } = await supabase.from("profiles").select("dashboard_color").eq("id", user.id).maybeSingle();
      if (active && data?.dashboard_color && /^#[0-9A-Fa-f]{6}$/.test(data.dashboard_color)) {
        setColorState(data.dashboard_color);
      }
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

  const saveColor = useCallback(async () => {
    if (!userId) {
      setError("Please sign in again before saving your appearance.");
      return;
    }
    setSaving(true);
    setSaved(false);
    setError(null);
    const supabase = createClient();
    const { error: updateError } = await supabase.from("profiles").update({ dashboard_color: color }).eq("id", userId);
    setSaving(false);
    if (updateError) {
      setError("Your color could not be saved. Please try again.");
      return;
    }
    setSaved(true);
  }, [color, userId]);

  const value = useMemo(() => ({ color, setColor, saveColor, saving, saved, error }), [color, setColor, saveColor, saving, saved, error]);
  return (
    <ThemeContext.Provider value={value}>
      <div style={{ ["--relay-accent" as string]: toRgb(color) } as React.CSSProperties} className="min-h-screen">
        {children}
      </div>
    </ThemeContext.Provider>
  );
}
