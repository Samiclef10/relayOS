"use client";

import { Check, RotateCcw } from "lucide-react";
import { useWorkspaceTheme } from "@/components/workspace-theme-provider";

const presets = [
  { name: "Relay Mint", color: "#65E6BD" },
  { name: "Ocean Blue", color: "#60A5FA" },
  { name: "Royal Purple", color: "#A78BFA" },
  { name: "Rose", color: "#FB7185" },
  { name: "Amber", color: "#FBBF24" },
  { name: "Coral", color: "#FB8B6B" },
  { name: "Emerald", color: "#34D399" },
  { name: "Arctic", color: "#67E8F9" },
];

export default function AppearanceSettings() {
  const { color, setColor, saveColor, saving, saved, error } = useWorkspaceTheme();
  return (
    <section className="px-6 py-8 md:px-10">
      <div className="max-w-4xl">
        <div className="text-sm font-medium text-relay-mint">PERSONALIZATION</div>
        <h2 className="mt-3 text-3xl font-semibold tracking-tight">Make RelayOS feel like yours.</h2>
        <p className="mt-3 max-w-2xl leading-7 text-relay-muted">Choose an accent color that matches your brand or simply reflects your personal taste. Your preference is saved to your account and does not affect other workspace members.</p>
        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-relay-line bg-relay-panel p-6">
            <h3 className="font-semibold">Choose a preset</h3>
            <p className="mt-1 text-sm text-relay-muted">Select a color to preview it across your dashboard.</p>
            <div className="mt-5 grid grid-cols-4 gap-3">
              {presets.map((preset) => <button key={preset.color} type="button" onClick={() => setColor(preset.color)} aria-label={preset.name} aria-pressed={color.toLowerCase() === preset.color.toLowerCase()} className="flex flex-col items-center gap-2 rounded-xl border border-transparent p-2 transition hover:border-relay-line">
                <span className="grid h-11 w-11 place-items-center rounded-full border-2 border-white/10" style={{ backgroundColor: preset.color }}>{color.toLowerCase() === preset.color.toLowerCase() ? <Check size={20} className="text-slate-950" /> : null}</span>
                <span className="text-center text-xs text-relay-muted">{preset.name}</span>
              </button>)}
            </div>
            <div className="mt-8 border-t border-relay-line pt-6">
              <h3 className="font-semibold">Your brand color</h3>
              <p className="mt-1 text-sm text-relay-muted">Use the color picker or enter a HEX color code.</p>
              <div className="mt-4 flex flex-wrap items-center gap-3">
                <input aria-label="Choose custom dashboard color" type="color" value={color} onChange={(event) => setColor(event.target.value)} className="h-12 w-14 cursor-pointer rounded-lg border-0 bg-transparent p-1" />
                <input aria-label="HEX color code" value={color} onChange={(event) => setColor(event.target.value)} className="w-36 rounded-lg border border-relay-line bg-[#101a2a] px-3 py-3 font-mono text-sm uppercase text-white outline-none focus:border-relay-mint" />
                <button type="button" onClick={() => setColor("#65E6BD")} className="inline-flex items-center gap-2 rounded-lg border border-relay-line px-3 py-3 text-sm text-slate-300 hover:bg-[#203248]"><RotateCcw size={14} /> Reset</button>
              </div>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button type="button" onClick={() => void saveColor()} disabled={saving} className="rounded-xl bg-relay-mint px-5 py-3 text-sm font-semibold text-relay-ink transition hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60">{saving ? "Saving..." : "Save appearance"}</button>
              {saved ? <span className="text-sm text-emerald-300">Your appearance has been saved.</span> : null}
            </div>
            {error ? <p role="alert" className="mt-3 text-sm text-rose-300">{error}</p> : null}
          </div>
          <div className="rounded-2xl border border-relay-line bg-relay-panel p-6">
            <h3 className="font-semibold">Live preview</h3>
            <p className="mt-1 text-sm text-relay-muted">This is how your selected accent color will appear.</p>
            <div className="mt-5 overflow-hidden rounded-xl border border-relay-line bg-[#101a2a]">
              <div className="flex items-center gap-3 border-b border-relay-line p-4"><span className="grid h-8 w-8 place-items-center rounded-lg bg-relay-mint text-relay-ink"><Check size={17} /></span><span className="text-sm font-semibold">Your workspace</span></div>
              <div className="p-4">
                <div className="inline-flex rounded-full bg-relay-mint/10 px-3 py-1.5 text-xs font-semibold text-relay-mint">SYSTEM HEALTHY</div>
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-lg border border-relay-line p-3"><div className="text-xs text-relay-muted">Events received</div><div className="mt-2 text-2xl font-semibold">128</div></div>
                  <div className="rounded-lg border border-relay-line p-3"><div className="text-xs text-relay-muted">Active monitors</div><div className="mt-2 text-2xl font-semibold">06</div></div>
                </div>
                <button type="button" className="mt-4 rounded-lg bg-relay-mint px-4 py-2.5 text-xs font-semibold text-relay-ink">Primary action</button>
                <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full w-2/3 rounded-full bg-relay-mint" /></div>
                <div className="mt-2 font-mono text-xs text-relay-muted">{color.toUpperCase()}</div>
              </div>
            </div>
            <p className="mt-5 text-xs leading-6 text-relay-muted">The accent color updates buttons, active navigation, status highlights and other key interface elements. Core backgrounds and text remain tuned for readability.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
