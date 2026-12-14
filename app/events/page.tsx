import Link from "next/link";
import { redirect } from "next/navigation";
import { Activity, Clock3, RadioTower } from "lucide-react";
import WorkspaceShell from "@/components/workspace-shell";
import { createClient } from "@/lib/supabase/server";

export default async function EventsPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: activeOrganizationId } = await supabase.rpc("get_active_workspace_id");
  const { data: membership } = await supabase
    .from("memberships")
    .select("organization_id, organizations(name)")
    .eq("user_id", user.id)
    .eq("organization_id", activeOrganizationId)
    .maybeSingle();
  if (!membership?.organization_id) redirect("/onboarding");

  const { data: events, error } = await supabase
    .from("events")
    .select("id,event_type,source,correlation_id,status,received_at,payload")
    .eq("organization_id", membership.organization_id)
    .order("received_at", { ascending: false })
    .limit(50);

  return (
    <WorkspaceShell active="events">
    <main className="min-h-screen px-6 py-8 md:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
          <div><div className="text-sm font-medium text-relay-mint">EVENT ACTIVITY</div><h1 className="mt-2 text-3xl font-semibold">Events</h1><p className="mt-2 text-sm text-relay-muted">The latest events received by your workspace.</p></div>
          <Link href="/endpoints" className="inline-flex items-center gap-2 rounded-lg bg-relay-mint px-4 py-3 text-sm font-semibold text-relay-ink"><RadioTower size={16} /> Manage endpoints</Link>
        </div>
        {error && <p className="mt-6 text-sm text-red-300">Events could not be loaded: {error.message}</p>}
        <section className="mt-8">
          <div className="mb-4 flex items-center gap-2"><Activity size={18} className="text-relay-mint" /><h2 className="font-semibold">Recent events</h2><span className="text-xs text-relay-muted">({events?.length ?? 0} shown)</span></div>
          {!events?.length ? <div className="rounded-2xl border border-dashed border-relay-line p-12 text-center"><Activity size={28} className="mx-auto text-relay-muted" /><p className="mt-3 text-sm font-medium">No events received yet</p><p className="mt-1 text-sm text-relay-muted">Create an endpoint and send your first event to see it here.</p></div> : <div className="space-y-3">{events.map((event) => <article key={event.id} className="rounded-2xl border border-relay-line bg-relay-panel p-5"><div className="flex flex-wrap items-center justify-between gap-3"><div className="font-mono text-sm font-semibold text-relay-mint">{event.event_type}</div><span className="rounded-full bg-[#203248] px-3 py-1 text-xs text-slate-300">{event.status}</span></div><div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-relay-muted"><span>Source: {event.source ?? "Not specified"}</span><span>Correlation: {event.correlation_id ?? "Not supplied"}</span><span className="inline-flex items-center gap-1"><Clock3 size={13} /> {new Date(event.received_at).toLocaleString("en-GB", { timeZone: "UTC" })} UTC</span></div><details className="mt-4"><summary className="cursor-pointer text-xs text-relay-mint">View payload</summary><pre className="mt-3 overflow-x-auto rounded-xl bg-[#0c1421] p-4 text-xs leading-5 text-slate-300">{JSON.stringify(event.payload, null, 2)}</pre></details></article>)}</div>}
        </section>
        <footer className="mt-12 border-t border-relay-line py-6 text-xs text-relay-muted">RelayOS by IHEETII TECHNOLOGIES LIMITED</footer>
      </div>
    </main>
    </WorkspaceShell>
  );
}
