import Link from "next/link";
import { redirect } from "next/navigation";
import { Activity, ArrowUpRight, BellRing, Cable, CircleCheck, Workflow } from "lucide-react";
import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: membership } = await supabase
    .from("memberships")
    .select("role, organizations(id, name, slug)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  const organization = membership?.organizations as unknown as { id: string; name: string; slug: string } | null;
  if (!organization) redirect("/onboarding");

  const orgId = organization.id;
  const [events, workflows, incidents] = await Promise.all([
    supabase.from("events").select("id", { count: "exact", head: true }).eq("organization_id", orgId),
    supabase.from("workflows").select("id", { count: "exact", head: true }).eq("organization_id", orgId).eq("is_active", true),
    supabase.from("incidents").select("id", { count: "exact", head: true }).eq("organization_id", orgId).in("status", ["open", "investigating"]),
  ]);

  const metrics = [
    { label: "Events received", value: String(events.count ?? 0), note: "Events stored in this workspace", icon: Activity },
    { label: "Active monitors", value: String(workflows.count ?? 0), note: "Workflow monitors enabled", icon: Workflow },
    { label: "Open incidents", value: String(incidents.count ?? 0), note: "Incidents needing attention", icon: BellRing },
    { label: "Workspace role", value: membership?.role ?? "member", note: "Your access level", icon: CircleCheck },
  ];

  return (
    <main className="min-h-screen lg:grid lg:grid-cols-[250px_1fr]">
      <aside className="hidden border-r border-relay-line bg-[#101a2a] p-6 lg:block">
        <Link href="/dashboard" aria-label="RelayOS overview" className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-relay-mint text-relay-ink"><Activity size={22} /></div>
          <div><div className="text-lg font-semibold tracking-tight">RelayOS</div><div className="text-xs text-relay-muted">by IHEETII</div></div>
        </Link>
        <div className="mt-12 text-xs font-semibold uppercase tracking-[.18em] text-relay-muted">Workspace</div>
        <nav className="mt-4 space-y-1">
          <div className="rounded-xl bg-[#203248] px-4 py-3 text-sm font-medium text-relay-mint">Overview</div>
          {["Events", "Endpoints", "Workflow monitors", "Incidents", "Investigations", "Recoveries", "Integrations"].map((item) => item === "Events" ? <Link key={item} href="/events" className="block rounded-xl px-4 py-3 text-sm text-slate-300 hover:bg-[#203248] hover:text-relay-mint">{item}</Link> : item === "Endpoints" ? <Link key={item} href="/endpoints" className="block rounded-xl px-4 py-3 text-sm text-slate-300 hover:bg-[#203248] hover:text-relay-mint">{item}</Link> : item === "Workflow monitors" ? <Link key={item} href="/workflows" className="block rounded-xl px-4 py-3 text-sm text-slate-300 hover:bg-[#203248] hover:text-relay-mint">{item}</Link> : item === "Incidents" ? <Link key={item} href="/incidents" className="block rounded-xl px-4 py-3 text-sm text-slate-300 hover:bg-[#203248] hover:text-relay-mint">{item}</Link> : <div key={item} className="rounded-xl px-4 py-3 text-sm text-slate-500">{item}</div>)}
        </nav>
        <div className="mt-12 rounded-xl border border-relay-line p-4">
          <div className="flex items-center gap-2 text-sm font-medium"><Cable size={16} className="text-relay-mint" /> Workspace owner</div>
          <p className="mt-2 text-xs leading-5 text-relay-muted">Your workspace is isolated from other organizations.</p>
        </div>
      </aside>
      <section>
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-relay-line px-6 py-5 md:px-10">
          <div><div className="text-sm text-relay-muted">{organization.name} / Overview</div><h1 className="mt-1 text-xl font-semibold">Your workspace</h1></div>
          <div className="flex items-center gap-3"><span className="hidden rounded-full border border-relay-line px-3 py-1.5 text-xs text-relay-muted sm:inline-flex">{user.email}</span><form action="/auth/signout" method="post"><button className="rounded-lg border border-relay-line px-4 py-2.5 text-sm text-slate-300 hover:bg-relay-panel">Sign out</button></form></div>
        </header>
        <div className="px-6 py-8 md:px-10">
          <div className="max-w-3xl"><div className="text-sm font-medium text-relay-mint">WORKSPACE OVERVIEW</div><h2 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">Welcome to {organization.name}.</h2><p className="mt-3 max-w-2xl leading-7 text-relay-muted">Your workspace is ready. Connect an event source and create your first monitor to start observing real business outcomes.</p></div>
          <div className="mt-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{metrics.map(({ label, value, note, icon: Icon }) => <article key={label} className="rounded-2xl border border-relay-line bg-relay-panel p-5"><div className="flex items-center justify-between text-sm text-relay-muted"><span>{label}</span><Icon size={18} className="text-relay-mint" /></div><div className="mt-5 text-3xl font-semibold capitalize">{value}</div><p className="mt-2 text-xs text-relay-muted">{note}</p></article>)}</div>
          <div className="mt-7 grid gap-5 xl:grid-cols-[1.5fr_1fr]">
            <article className="rounded-2xl border border-relay-line bg-relay-panel p-6"><div className="flex items-center justify-between"><div><h3 className="font-semibold">Next step: connect an event source</h3><p className="mt-1 text-sm text-relay-muted">RelayOS needs events before it can monitor your workflows.</p></div><Cable className="text-relay-mint" /></div><div className="mt-7 space-y-5">{[{ n: "01", title: "Create a secure endpoint", desc: "Give a connected tool a destination for sending events." }, { n: "02", title: "Send a test event", desc: "Confirm that RelayOS can receive and store the event." }, { n: "03", title: "Create a workflow monitor", desc: "Define the next expected event and its completion window." }].map((step) => <div key={step.n} className="flex gap-4"><div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#203248] text-xs font-semibold text-relay-mint">{step.n}</div><div><div className="text-sm font-medium">{step.title}</div><p className="mt-1 text-sm text-relay-muted">{step.desc}</p></div></div>)}</div><Link href="/endpoints" className="mt-8 inline-flex items-center gap-2 rounded-lg bg-relay-mint px-4 py-3 text-sm font-semibold text-relay-ink">Manage endpoints <ArrowUpRight size={15} /></Link></article>
            <article className="rounded-2xl border border-relay-line bg-relay-panel p-6"><div className="flex items-center gap-2"><CircleCheck size={18} className="text-relay-mint" /><h3 className="font-semibold">Workspace is ready</h3></div><div className="mt-6 rounded-xl bg-[#132d2a] p-4"><div className="text-sm font-medium text-relay-mint">Organization created</div><div className="mt-1 break-all text-xs text-slate-400">{organization.slug}</div></div><p className="mt-5 text-sm leading-6 text-relay-muted">Counts on this dashboard are read from your workspace database. They will remain at zero until real events, monitors or incidents are created.</p></article>
          </div>
          <footer className="mt-12 border-t border-relay-line py-6 text-xs text-relay-muted">RelayOS by IHEETII TECHNOLOGIES LIMITED</footer>
        </div>
      </section>
    </main>
  );
}
