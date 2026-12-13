import Link from "next/link";
import { Activity, BellRing, Cable, CircleCheck, Clock3, ShieldCheck, Workflow } from "lucide-react";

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
        <div className="mt-12 text-xs font-semibold uppercase tracking-[.18em] text-relay-muted">Platform</div>
        <nav className="mt-4 space-y-1">
          <a href="#overview" className="block rounded-xl bg-[#203248] px-4 py-3 text-sm font-medium text-relay-mint">Overview</a>
          <a href="#capabilities" className="block rounded-xl px-4 py-3 text-sm text-slate-400 hover:bg-[#203248] hover:text-relay-mint">Capabilities</a>
          <a href="#how-it-works" className="block rounded-xl px-4 py-3 text-sm text-slate-400 hover:bg-[#203248] hover:text-relay-mint">How it works</a>
        </nav>
        <div className="absolute bottom-6 left-6 right-6 rounded-xl border border-relay-line p-4">
          <div className="flex items-center gap-2 text-sm font-medium"><ShieldCheck size={16} className="text-relay-mint" /> Secure by design</div>
          <p className="mt-2 text-xs leading-5 text-relay-muted">Workspace data is protected with tenant level access controls.</p>
        </div>
      </aside>
      <section className="lg:ml-64">
        <header className="flex items-center justify-between border-b border-relay-line px-6 py-5 md:px-10">
          <div><div className="text-sm text-relay-muted">RelayOS / Platform</div><h1 className="mt-1 text-xl font-semibold">Workflow intelligence</h1></div>
          <span className="rounded-full border border-relay-line px-3 py-1.5 text-xs text-relay-muted">Product preview</span>
        </header>
        <div className="px-6 py-8 md:px-10">
          <section id="overview" className="max-w-3xl scroll-mt-8">
            <div className="text-sm font-medium text-relay-mint">BUSINESS WORKFLOW INTELLIGENCE</div>
            <h2 className="mt-3 text-3xl font-semibold tracking-tight md:text-5xl">Know when your workflows fail. Understand why. Fix them before they cost you.</h2>
            <p className="mt-5 max-w-2xl text-base leading-8 text-relay-muted">RelayOS watches the business processes running across your connected tools, detects missing or delayed steps, and helps your team understand what needs attention.</p>
          </section>
          <section id="capabilities" className="mt-10 grid scroll-mt-8 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map(({label,value,note,icon:Icon}) => <article key={label} className="rounded-2xl border border-relay-line bg-relay-panel p-5"><div className="flex items-center justify-between text-sm text-relay-muted"><span>{label}</span><Icon size={18} className="text-relay-mint" /></div><div className="mt-5 text-3xl font-semibold">{value}</div><p className="mt-2 text-xs text-relay-muted">{note}</p></article>)}
          </section>
          <section id="how-it-works" className="mt-7 grid scroll-mt-8 gap-5 xl:grid-cols-[1.5fr_1fr]">
            <article className="rounded-2xl border border-relay-line bg-relay-panel p-6">
              <div className="flex items-center justify-between"><div><h3 className="font-semibold">From activity to confidence</h3><p className="mt-1 text-sm text-relay-muted">A clear view of what should happen across your business systems.</p></div><Cable className="text-relay-mint" /></div>
              <div className="mt-7 space-y-5">{[{n:"01",title:"Connect your tools",desc:"Send events from your CRM, forms, automations and other business apps."},{n:"02",title:"Define expected outcomes",desc:"Set the next event you expect and how long it should take."},{n:"03",title:"Spot and investigate issues",desc:"See missing steps, delayed activity and incidents in one place."}].map((step)=><div key={step.n} className="flex gap-4"><div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-[#203248] text-xs font-semibold text-relay-mint">{step.n}</div><div><div className="text-sm font-medium">{step.title}</div><p className="mt-1 text-sm leading-6 text-relay-muted">{step.desc}</p></div></div>)}</div>
              <p className="mt-8 text-sm text-relay-muted">Built to work alongside the automation and CRM platforms your business already uses.</p>
            </article>
            <article className="rounded-2xl border border-relay-line bg-relay-panel p-6">
              <div className="flex items-center gap-2"><Clock3 size={18} className="text-relay-mint"/><h3 className="font-semibold">Platform status</h3></div>
              <div className="mt-6 flex items-center gap-3 rounded-xl bg-[#132d2a] p-4"><span className="h-2.5 w-2.5 rounded-full bg-relay-mint"/><div><div className="text-sm font-medium text-relay-mint">Foundation deployed</div><div className="mt-1 text-xs text-slate-400">Core workspace and event intake are available.</div></div></div>
              <p className="mt-5 text-sm leading-6 text-relay-muted">Connect an event source and configure a workflow monitor to begin seeing real activity and outcomes in your workspace.</p>
            </article>
          </section>
          <footer className="mt-12 border-t border-relay-line py-6 text-xs text-relay-muted">RelayOS by IHEETII TECHNOLOGIES LIMITED</footer>
        </div>
      </section>
    </main>
  );
}
