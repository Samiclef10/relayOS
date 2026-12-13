import Link from "next/link";
import { Activity, ArrowUpRight, BellRing, Cable, CircleCheck, Clock3, ShieldCheck, Workflow } from "lucide-react";

const metrics = [
  { label: "Events received", value: "0", note: "Waiting for your first connection", icon: Activity },
  { label: "Workflows monitored", value: "0", note: "No monitors configured yet", icon: Workflow },
  { label: "Open incidents", value: "0", note: "No live incidents recorded", icon: BellRing },
  { label: "Successful outcomes", value: "—", note: "Available after workflow setup", icon: CircleCheck },
];

export default function Home() {
  return (
    <main className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-relay-line bg-[#101a2a] p-6 lg:block">
        <Link href="/" aria-label="RelayOS home" className="flex items-center gap-3 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-relay-mint">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-relay-mint text-relay-ink"><Activity size={22} /></div>
          <div><div className="text-lg font-semibold tracking-tight">RelayOS</div><div className="text-xs text-relay-muted">by IHEETII</div></div>
        </Link>
        <div className="mt-12 text-xs font-semibold uppercase tracking-[.18em] text-relay-muted">Workspace</div>
        <nav className="mt-4 space-y-1">
          <div className="rounded-xl bg-[#203248] px-4 py-3 text-sm font-medium text-relay-mint">Overview</div>
          {["Events", "Endpoints", "Workflow monitors", "Incidents", "Investigations", "Recoveries", "Integrations"].map((item) => <div key={item} className="rounded-xl px-4 py-3 text-sm text-slate-400">{item}</div>)}
        </nav>
        <div className="absolute bottom-6 left-6 right-6 rounded-xl border border-relay-line p-4">
          <div className="flex items-center gap-2 text-sm font-medium"><ShieldCheck size={16} className="text-relay-mint" /> Secure by design</div>
          <p className="mt-2 text-xs leading-5 text-relay-muted">Your workspace data is protected with tenant level access controls.</p>
        </div>
      </aside>
      <section className="lg:ml-64">
        <header className="flex items-center justify-between border-b border-relay-line px-6 py-5 md:px-10">
          <div><div className="text-sm text-relay-muted">Workspace / Overview</div><h1 className="mt-1 text-xl font-semibold">Good evening</h1></div>
          <div className="flex items-center gap-3"><span className="hidden rounded-full border border-relay-line px-3 py-1.5 text-xs text-relay-muted sm:inline-flex">Foundation preview</span><Link href="/login" className="rounded-lg bg-relay-mint px-4 py-2.5 text-sm font-semibold text-relay-ink hover:opacity-90">Sign in <ArrowUpRight className="ml-1 inline" size={15} /></Link></div>
        </header>
        <div className="px-6 py-8 md:px-10">
          <div className="max-w-3xl"><div className="text-sm font-medium text-relay-mint">WORKFLOW INTELLIGENCE</div><h2 className="mt-3 text-3xl font-semibold tracking-tight md:text-4xl">Know what is happening across your business.</h2><p className="mt-3 max-w-2xl leading-7 text-relay-muted">RelayOS is being prepared to monitor your connected tools, detect missing steps and help you understand failures before they affect customers.</p></div>
          <div className="mt-9 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{metrics.map(({label,value,note,icon:Icon}) => <article key={label} className="rounded-2xl border border-relay-line bg-relay-panel p-5"><div className="flex items-center justify-between text-sm text-relay-muted"><span>{label}</span><Icon size={18} className="text-relay-mint" /></div><div className="mt-5 text-3xl font-semibold">{value}</div><p className="mt-2 text-xs text-relay-muted">{note}</p></article>)}</div>
          <div className="mt-7 grid gap-5 xl:grid-cols-[1.5fr_1fr]">
            <article className="rounded-2xl border border-relay-line bg-relay-panel p-6"><div className="flex items-center justify-between"><div><h3 className="font-semibold">Get your first workflow online</h3><p className="mt-1 text-sm text-relay-muted">Three steps to start monitoring business outcomes.</p></div><Cable className="text-relay-mint" /></div><div className="mt-7 space-y-5">{[{n:"01",title:"Create your workspace",desc:"Set up your team and workspace profile."},{n:"02",title:"Connect an event source",desc:"Create a secure endpoint for your first webhook."},{n:"03",title:"Define an expected outcome",desc:"Tell RelayOS which event should happen next and when."}].map((step)=><div key={step.n} className="flex gap-4"><div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#203248] text-xs font-semibold text-relay-mint">{step.n}</div><div><div className="text-sm font-medium">{step.title}</div><p className="mt-1 text-sm text-relay-muted">{step.desc}</p></div></div>)}</div><Link href="/login" className="mt-8 inline-flex items-center gap-2 rounded-lg bg-relay-mint px-4 py-3 text-sm font-semibold text-relay-ink">Get started <ArrowUpRight size={16}/></Link></article>
            <article className="rounded-2xl border border-relay-line bg-relay-panel p-6"><div className="flex items-center gap-2"><Clock3 size={18} className="text-relay-mint"/><h3 className="font-semibold">System status</h3></div><div className="mt-6 flex items-center gap-3 rounded-xl bg-[#132d2a] p-4"><span className="h-2.5 w-2.5 rounded-full bg-relay-mint"/><div><div className="text-sm font-medium text-relay-mint">Foundation deployed</div><div className="mt-1 text-xs text-slate-400">Live event processing is not enabled yet.</div></div></div><p className="mt-5 text-sm leading-6 text-relay-muted">This workspace currently contains no customer events or workflow results. Metrics will populate from your actual data after the backend and integrations are connected.</p></article>
          </div>
          <footer className="mt-12 border-t border-relay-line py-6 text-xs text-relay-muted">RelayOS by IHEETII TECHNOLOGIES LIMITED · Product foundation preview</footer>
        </div>
      </section>
    </main>
  );
}
