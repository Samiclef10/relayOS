"use client";

import { Check, RotateCcw } from "lucide-react";
import { useWorkspaceTheme } from "@/components/workspace-theme-provider";

const accentPresets = [
  { name: "Relay Mint", color: "#65E6BD" },
  { name: "Ocean Blue", color: "#60A5FA" },
  { name: "Royal Purple", color: "#A78BFA" },
  { name: "Rose", color: "#FB7185" },
  { name: "Amber", color: "#FBBF24" },
  { name: "Coral", color: "#FB8B6B" },
  { name: "Emerald", color: "#34D399" },
  { name: "Arctic", color: "#67E8F9" },
];

const backgroundPresets = [
  { name: "Midnight", color: "#0c1421" },
  { name: "Deep Navy", color: "#101b30" },
  { name: "Slate", color: "#1e293b" },
  { name: "Charcoal", color: "#202124" },
  { name: "Deep Plum", color: "#241b2f" },
  { name: "Forest", color: "#14251f" },
];

export default function AppearanceSettings() {
  const { color, background, setColor, setBackground, saveColor, saving, saved, error } = useWorkspaceTheme();
  return (
    <section className="px-6 py-8 md:px-10">
      <div className="max-w-5xl">
        <div className="text-sm font-medium text-relay-mint">PERSONALIZATION</div>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight">Make RelayOS feel like yours.</h2>
        <p className="mt-3 max-w-2xl leading-7 text-relay-muted">Personalize both your accent and dashboard background. Your choices are saved to your account and do not affect other workspace members.</p>
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-relay-line bg-relay-panel p-6">
            <h3 className="font-semibold">Accent color</h3>
            <p className="mt-1 text-sm text-relay-muted">Used for buttons, active links, icons and highlights.</p>
            <div className="mt-4 grid grid-cols-4 gap-3">
              {accentPresets.map((preset) => <button key={preset.color} type="button" onClick={() => setColor(preset.color)} aria-label={preset.name} aria-pressed={color.toLowerCase() === preset.color.toLowerCase()} className="flex flex-col items-center gap-2 rounded-xl border border-transparent p-2 hover:border-relay-line">
                <span className="grid h-10 w-10 place-items-center rounded-full border-2 border-white/10" style={{ backgroundColor: preset.color }}>{color.toLowerCase() === preset.color.toLowerCase() ? <Check size={18} className="text-slate-950" /> : null}</span>
                <span className="text-center text-xs text-relay-muted">{preset.name}</span>
              </button>)}
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <input aria-label="Custom accent color" type="color" value={color} onChange={(event) => setColor(event.target.value)} className="h-11 w-12 cursor-pointer bg-transparent" />
              <input aria-label="Accent HEX code" value={color} onChange={(event) => setColor(event.target.value)} className="w-32 rounded-lg border border-relay-line bg-[#101a2a] px-3 py-2.5 font-mono text-sm uppercase text-white" />
            </div>
          </div>

          <div className="rounded-2xl border border-relay-line bg-relay-panel p-6">
            <h3 className="font-semibold">Dashboard background</h3>
            <p className="mt-1 text-sm text-relay-muted">Change the main dashboard canvas and sidebar tone.</p>
            <div className="mt-4 grid grid-cols-3 gap-3">
              {backgroundPresets.map((preset) => <button key={preset.color} type="button" onClick={() => setBackground(preset.color)} aria-label={preset.name} aria-pressed={background.toLowerCase() === preset.color.toLowerCase()} className="flex flex-col items-center gap-2 rounded-xl border border-transparent p-2 hover:border-relay-line">
                <span className="grid h-10 w-10 place-items-center rounded-full border-2 border-white/10" style={{ backgroundColor: preset.color }}>{background.toLowerCase() === preset.color.toLowerCase() ? <Check size={18} className="text-white" /> : null}</span>
                <span className="text-center text-xs text-relay-muted">{preset.name}</span>
              </button>)}
            </div>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <input aria-label="Custom dashboard background" type="color" value={background} onChange={(event) => setBackground(event.target.value)} className="h-11 w-12 cursor-pointer bg-transparent" />
              <input aria-label="Background HEX code" value={background} onChange={(event) => setBackground(event.target.value)} className="w-32 rounded-lg border border-relay-line bg-[#101a2a] px-3 py-2.5 font-mono text-sm uppercase text-white" />
              <button type="button" onClick={() => setBackground("#0c1421")} className="inline-flex items-center gap-2 rounded-lg border border-relay-line px-3 py-2.5 text-sm text-slate-300 hover:bg-white/10"><RotateCcw size={14} /> Reset</button>
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-2xl border border-relay-line p-6" style={{ backgroundColor: background }}>
          <h3 className="font-semibold">Live dashboard preview</h3>
          <p className="mt-1 text-sm text-slate-300">Preview your selected background and accent together.</p>
          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <div className="rounded-xl border border-white/10 p-4" style={{ backgroundColor: `color-mix(in srgb, ${background} 78%, white)` }}>
              <div className="text-xs text-slate-300">Events received</div><div className="mt-2 text-2xl font-semibold">128</div>
            </div>
            <div className="rounded-xl border border-white/10 p-4" style={{ backgroundColor: `color-mix(in srgb, ${background} 78%, white)` }}>
              <div className="text-xs text-slate-300">Active monitors</div><div className="mt-2 text-2xl font-semibold">06</div>
            </div>
            <div className="flex items-center rounded-xl border border-white/10 p-4" style={{ backgroundColor: `color-mix(in srgb, ${background} 78%, white)` }}>
              <span className="rounded-lg px-4 py-2 text-sm font-semibold text-slate-950" style={{ backgroundColor: color }}>Primary action</span>
            </div>
          </div>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full w-2/3 rounded-full" style={{ backgroundColor: color }} /></div>
          <div className="mt-3 flex flex-wrap gap-4 font-mono text-xs text-slate-300"><span>Accent: {color.toUpperCase()}</span><span>Background: {background.toUpperCase()}</span></div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => void saveColor()} disabled={saving} className="rounded-xl bg-relay-mint px-5 py-3 text-sm font-semibold text-relay-ink transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60">{saving ? "Saving..." : "Save appearance"}</button>
          {saved ? <span className="text-sm text-emerald-300">Your appearance has been saved.</span> : null}
          {error ? <p role="alert" className="text-sm text-rose-300">{error}</p> : null}
        </div>
      </div>
    </section>
  );
}
