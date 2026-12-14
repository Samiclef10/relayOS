"use client";

import Link from "next/link";
import { Activity, Cable, Palette, Users } from "lucide-react";
import WorkspaceThemeProvider from "@/components/workspace-theme-provider";
import WorkspaceSwitcher from "@/components/workspace-switcher";

type WorkspaceShellProps = {
  active: "overview" | "events" | "endpoints" | "workflows" | "incidents" | "investigations" | "recoveries" | "integrations" | "appearance" | "access";
  children: React.ReactNode;
};

const navigation = [
  { label: "Overview", href: "/dashboard", key: "overview" },
  { label: "Events", href: "/events", key: "events" },
  { label: "Endpoints", href: "/endpoints", key: "endpoints" },
  { label: "Workflow monitors", href: "/workflows", key: "workflows" },
  { label: "Incidents", href: "/incidents", key: "incidents" },
  { label: "Investigations", href: "/investigations", key: "investigations" },
  { label: "Recoveries", href: "/recoveries", key: "recoveries" },
  { label: "Integrations", href: "/integrations", key: "integrations" },
  { label: "Appearance", href: "/appearance", key: "appearance" },
  { label: "Workspace access", href: "/access", key: "access" },
] as const;

export default function WorkspaceShell({ active, children }: WorkspaceShellProps) {
  return (
    <WorkspaceThemeProvider>
      <div className="min-h-screen bg-[var(--relay-background)] lg:grid lg:grid-cols-[250px_minmax(0,1fr)]">
        <aside className="border-b border-relay-line bg-[var(--relay-sidebar-background)] p-5 sm:p-6 lg:min-h-screen lg:border-b-0 lg:border-r">
          <Link href="/dashboard" aria-label="RelayOS overview" className="flex items-center gap-3">
            <div className="grid h-10 w-10 place-items-center rounded-xl bg-relay-mint text-relay-ink"><Activity size={22} /></div>
            <div><div className="text-lg font-semibold tracking-tight">RelayOS</div><div className="text-xs text-relay-muted">by IHEETII</div></div>
          </Link>
          <WorkspaceSwitcher />
          <div className="mt-7 text-xs font-semibold uppercase tracking-[.18em] text-relay-muted lg:mt-8">Workspace</div>
          <nav aria-label="Workspace navigation" className="mt-3 grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-1">
            {navigation.map((item) => (
              <Link key={item.key} href={item.href} aria-current={active === item.key ? "page" : undefined}
                className={active === item.key
                  ? "rounded-xl bg-white/10 px-4 py-3 text-sm font-medium text-relay-mint"
                  : "rounded-xl px-4 py-3 text-sm text-slate-300 transition hover:bg-white/10 hover:text-relay-mint"}>
                <span className="inline-flex items-center gap-2">{item.key === "appearance" ? <Palette size={15} /> : item.key === "access" ? <Users size={15} /> : null}{item.label}</span>
              </Link>
            ))}
          </nav>
          <div className="mt-6 rounded-xl border border-relay-line p-4 lg:mt-12">
            <div className="flex items-center gap-2 text-sm font-medium"><Cable size={16} className="text-relay-mint" /> Workspace owner</div>
            <p className="mt-2 text-xs leading-5 text-relay-muted">Your workspace is isolated from other organizations.</p>
          </div>
        </aside>
        <main className="min-w-0 bg-[var(--relay-background)]">{children}</main>
      </div>
    </WorkspaceThemeProvider>
  );
}
