import Link from "next/link";
import { redirect } from "next/navigation";
import { AlertTriangle, Clock3 } from "lucide-react";
import WorkspaceShell from "@/components/workspace-shell";
import { createClient } from "@/lib/supabase/server";

export default async function IncidentsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: activeOrganizationId } = await supabase.rpc("get_active_workspace_id");
  const { data: membership } = await supabase
    .from("memberships")
    .select("organization_id")
    .eq("user_id", user.id)
    .eq("organization_id", activeOrganizationId)
    .maybeSingle();
  if (!membership?.organization_id) redirect("/onboarding");

  const { data: incidents, error } = await supabase
    .from("incidents")
    .select("id,title,description,severity,status,detected_at,resolved_at")
    .eq("organization_id", membership.organization_id)
    .order("detected_at", { ascending: false })
    .limit(50);

  return (
    <WorkspaceShell active="incidents">
    <main className="min-h-screen px-6 py-8 md:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="mt-8"><div className="text-sm font-medium text-relay-mint">WORKFLOW RELIABILITY</div><h1 className="mt-2 text-3xl font-semibold">Incidents</h1><p className="mt-2 text-sm text-relay-muted">Failures and missed workflow outcomes that need attention.</p></div>
        {error && <p className="mt-6 text-sm text-red-300">Incidents could not be loaded: {error.message}</p>}
        <section className="mt-8">
          <div className="mb-4 flex items-center gap-2"><AlertTriangle size={18} className="text-relay-mint" /><h2 className="font-semibold">Recent incidents</h2><span className="text-xs text-relay-muted">({incidents?.length ?? 0} shown)</span></div>
          {!incidents?.length ? <div className="rounded-2xl border border-dashed border-relay-line p-12 text-center"><AlertTriangle size={28} className="mx-auto text-relay-muted" /><p className="mt-3 text-sm font-medium">No incidents recorded</p><p className="mt-1 text-sm text-relay-muted">If a monitored workflow misses its completion window, RelayOS will create an incident here.</p></div> : <div className="space-y-3">{incidents.map((incident) => <article key={incident.id} className="rounded-2xl border border-relay-line bg-relay-panel p-5"><div className="flex flex-wrap items-center justify-between gap-3"><h3 className="font-semibold">{incident.title}</h3><div className="flex gap-2"><span className="rounded-full bg-amber-950 px-3 py-1 text-xs text-amber-200">{incident.severity}</span><span className="rounded-full bg-[#203248] px-3 py-1 text-xs text-slate-300">{incident.status}</span></div></div>{incident.description && <p className="mt-3 text-sm leading-6 text-relay-muted">{incident.description}</p>}<div className="mt-3 flex items-center gap-1 text-xs text-relay-muted"><Clock3 size={13} /> Detected {new Date(incident.detected_at).toLocaleString("en-GB", { timeZone: "UTC" })} UTC</div></article>)}</div>}
        </section>
        <footer className="mt-12 border-t border-relay-line py-6 text-xs text-relay-muted">RelayOS by IHEETII TECHNOLOGIES LIMITED</footer>
      </div>
    </main>
    </WorkspaceShell>
  );
}
