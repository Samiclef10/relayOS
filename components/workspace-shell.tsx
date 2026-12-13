import Link from "next/link";
import { Activity, BellRing, Cable, CircleCheck, Workflow } from "lucide-react";

type WorkspaceShellProps = {
  active: "overview" | "events" | "endpoints" | "workflows" | "incidents" | "investigations";
  children: React.ReactNode;
};

const navigation = [
  { label: "Overview", href: "/dashboard", key: "overview" },
  { label: "Events", href: "/events", key: "events" },
  { label: "Endpoints", href: "/endpoints", key: "endpoints" },
  { label: "Workflow monitors", href: "/workflows", key: "workflows" },
  { label: "Incidents", href: "/incidents", key: "incidents" },
  { label: "Investigations", href: "/investigations", key: "investigations" },
] as const;

export default function WorkspaceShell({ active, children }: WorkspaceShellProps) {
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[250px_minmax(0,1fr)]">
      <aside className="border-b border-relay-line bg-[#101a2a] p-5 sm:p-6 lg:min-h-screen lg:border-b-0 lg:border-r">
        <Link href="/dashboard" aria-label="RelayOS overview" className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-relay-mint text-relay-ink"><Activity size={22} /></div>
          <div><div className="text-lg font-semibold tracking-tight">RelayOS</div><div className="text-xs text-relay-muted">by IHEETII</div></div>
        </Link>
        <div className="mt-7 text-xs font-semibold uppercase tracking-[.18em] text-relay-muted lg:mt-12">Workspace</div>
        <nav aria-label="Workspace navigation" className="mt-3 grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-1">
          {navigation.map((item) => (
            <Link key={item.key} href={item.href} aria-current={active === item.key ? "page" : undefined}
              className={active === item.key
                ? "rounded-xl bg-[#203248] px-4 py-3 text-sm font-medium text-relay-mint"
                : "rounded-xl px-4 py-3 text-sm text-slate-300 transition hover:bg-[#203248] hover:text-relay-mint"}>
              {item.label}
            </Link>
          ))}
          <div className="rounded-xl px-4 py-3 text-sm text-slate-500">Recoveries</div>
          <div className="rounded-xl px-4 py-3 text-sm text-slate-500">Integrations</div>
        </nav>
        <div className="mt-6 rounded-xl border border-relay-line p-4 lg:mt-12">
          <div className="flex items-center gap-2 text-sm font-medium"><Cable size={16} className="text-relay-mint" /> Workspace owner</div>
          <p className="mt-2 text-xs leading-5 text-relay-muted">Your workspace is isolated from other organizations.</p>
        </div>
      </aside>
      <div className="min-w-0">{children}</div>
    </div>
  );
}
