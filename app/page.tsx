import Link from "next/link";
import { Activity, ArrowRight, BellRing, CheckCircle2, Clock3, GitBranch, ShieldCheck, Workflow, Zap, AlertTriangle, Eye, RefreshCw } from "lucide-react";

const capabilities = [
  { icon: Eye, title: "See the whole process", description: "Bring important events from your business tools into one timeline, with the context your team needs." },
  { icon: BellRing, title: "Catch the step that never happened", description: "Define the next expected event and a time limit. Spot missing or delayed outcomes before they become bigger problems." },
  { icon: ShieldCheck, title: "Understand and respond", description: "Investigate event history, identify where a process stopped and record the action your team takes." },
];

const examples = [
  { title: "A new lead never gets a reply", detail: "A lead is captured, but the expected follow-up event never arrives.", impact: "Potential lost revenue", icon: AlertTriangle },
  { title: "A customer payment is not confirmed", detail: "A checkout starts, but the payment confirmation does not reach the next system.", impact: "Unresolved order", icon: Clock3 },
  { title: "An appointment workflow stops midway", detail: "A booking is created, but the expected confirmation or reminder is missing.", impact: "Poor customer experience", icon: Workflow },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5 md:px-10">
        <Link href="/" aria-label="RelayOS home" className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-relay-mint text-relay-ink"><Activity size={22} /></span>
          <span><span className="block text-lg font-semibold tracking-tight">RelayOS</span><span className="block text-xs text-relay-muted">by IHEETII Technologies</span></span>
        </Link>
        <nav className="hidden items-center gap-7 text-sm text-relay-muted md:flex">
          <a href="#how-it-works" className="hover:text-white">How it works</a>
          <a href="#use-cases" className="hover:text-white">Use cases</a>
          <a href="#integrations" className="hover:text-white">Integrations</a>
        </nav>
        <div className="flex items-center gap-3">
          <Link href="/login" className="hidden rounded-xl px-3 py-2 text-sm font-semibold text-slate-200 hover:text-relay-mint sm:inline-flex">Sign in</Link>
          <Link href="/login" className="inline-flex items-center gap-2 rounded-xl bg-relay-mint px-4 py-2.5 text-sm font-semibold text-relay-ink transition hover:brightness-105">Start free trial <ArrowRight size={16} /></Link>
        </div>
      </header>

      <section className="relative mx-auto max-w-7xl px-6 pb-20 pt-16 md:px-10 md:pb-28 md:pt-24">
        <div className="pointer-events-none absolute -right-40 top-10 h-[30rem] w-[30rem] rounded-full bg-relay-mint/10 blur-3xl" />
        <div className="relative grid items-center gap-14 lg:grid-cols-[1.05fr_.95fr]">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-relay-line bg-relay-panel px-3 py-1.5 text-xs font-medium text-relay-mint"><span className="h-2 w-2 rounded-full bg-relay-mint" /> BUSINESS WORKFLOW INTELLIGENCE</div>
            <h1 className="mt-8 text-4xl font-semibold leading-tight tracking-tight sm:text-5xl md:text-6xl">Your automations can run successfully while your business process fails.</h1>
            <p className="mt-7 max-w-2xl text-base leading-8 text-relay-muted md:text-lg">RelayOS helps you monitor the important steps across your business systems, catch missing or delayed outcomes, and understand when a process needs attention.</p>
            <div className="mt-9 flex flex-wrap items-center gap-4">
              <Link href="/login" className="inline-flex items-center gap-2 rounded-xl bg-relay-mint px-6 py-3.5 text-sm font-semibold text-relay-ink transition hover:brightness-105">Start your free trial <ArrowRight size={17} /></Link>
              <a href="#how-it-works" className="rounded-xl border border-relay-line px-6 py-3.5 text-sm font-semibold text-slate-200 transition hover:border-relay-mint">Explore how it works</a>
            </div>
            <p className="mt-5 text-xs text-relay-muted">For teams that rely on connected apps, automations and repeatable business processes.</p>
          </div>
          <div className="relative rounded-3xl border border-relay-line bg-relay-panel p-5 shadow-2xl md:p-7">
            <div className="flex items-center justify-between border-b border-relay-line pb-4">
              <div><div className="text-sm font-semibold">Workflow health</div><div className="mt-1 text-xs text-relay-muted">Illustrative monitoring scenario</div></div>
              <span className="rounded-full bg-amber-950/60 px-3 py-1 text-xs text-amber-300">Needs attention</span>
            </div>
            <div className="mt-5 space-y-3">
              <div className="flex items-center gap-3 rounded-xl border border-relay-line bg-[#0c1421] p-4"><span className="grid h-9 w-9 place-items-center rounded-lg bg-emerald-950 text-emerald-300"><CheckCircle2 size={18}/></span><div className="min-w-0 flex-1"><div className="text-sm font-medium">Lead captured</div><div className="mt-1 text-xs text-relay-muted">Website form · Event received</div></div><span className="text-xs text-emerald-300">Received</span></div>
              <div className="flex items-center gap-3 rounded-xl border border-amber-800/60 bg-amber-950/10 p-4"><span className="grid h-9 w-9 place-items-center rounded-lg bg-amber-950 text-amber-300"><Clock3 size={18}/></span><div className="min-w-0 flex-1"><div className="text-sm font-medium">Follow-up sent</div><div className="mt-1 text-xs text-relay-muted">Expected within 5 minutes</div></div><span className="text-xs text-amber-300">Overdue</span></div>
              <div className="rounded-xl border border-relay-line bg-[#0c1421] p-4"><div className="flex items-center gap-2 text-xs font-semibold text-relay-mint"><AlertTriangle size={14}/> POTENTIAL INCIDENT</div><p className="mt-2 text-sm leading-6 text-slate-300">The expected follow-up event has not been received. Review the event timeline and investigate.</p></div>
            </div>
            <p className="mt-4 text-[11px] leading-5 text-relay-muted">Concept illustration only. Actual monitoring depends on the events and expectations configured in your workspace.</p>
          </div>
        </div>
      </section>

      <section className="border-y border-relay-line bg-relay-panel/50">
        <div className="mx-auto grid max-w-7xl gap-8 px-6 py-14 md:grid-cols-3 md:px-10 md:py-16">
          {capabilities.map(({icon: Icon, title, description}) => <article key={title} className="max-w-sm"><div className="grid h-11 w-11 place-items-center rounded-xl bg-[#203248] text-relay-mint"><Icon size={21}/></div><h2 className="mt-5 text-lg font-semibold">{title}</h2><p className="mt-3 text-sm leading-7 text-relay-muted">{description}</p></article>)}
        </div>
      </section>

      <section id="use-cases" className="mx-auto max-w-7xl px-6 py-20 md:px-10 md:py-24">
        <div className="max-w-2xl"><div className="text-xs font-semibold uppercase tracking-[.2em] text-relay-mint">WHEN THE EXPECTED STEP GOES MISSING</div><h2 className="mt-4 text-3xl font-semibold leading-tight tracking-tight md:text-4xl">Small workflow failures can create expensive business problems.</h2><p className="mt-5 text-sm leading-7 text-relay-muted">Every business has critical handoffs. RelayOS gives you a way to define what should happen next and notice when it does not.</p></div>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {examples.map(({title,detail,impact,icon:Icon}) => <article key={title} className="rounded-2xl border border-relay-line bg-relay-panel p-6"><div className="grid h-11 w-11 place-items-center rounded-xl bg-[#203248] text-relay-mint"><Icon size={21}/></div><h3 className="mt-5 font-semibold">{title}</h3><p className="mt-3 min-h-20 text-sm leading-6 text-relay-muted">{detail}</p><div className="mt-5 border-t border-relay-line pt-4 text-xs font-medium text-amber-300">{impact}</div></article>)}
        </div>
      </section>

      <section id="how-it-works" className="border-y border-relay-line bg-relay-panel/40">
        <div className="mx-auto grid max-w-7xl gap-12 px-6 py-20 md:grid-cols-[.9fr_1.1fr] md:px-10 md:py-24">
          <div><div className="text-xs font-semibold uppercase tracking-[.2em] text-relay-mint">HOW IT WORKS</div><h2 className="mt-4 text-3xl font-semibold leading-tight tracking-tight md:text-4xl">Know the outcome, not just the activity.</h2><p className="mt-5 text-sm leading-7 text-relay-muted">A successful webhook confirms that an event reached a destination. It does not automatically prove that the next business action happened. RelayOS helps you monitor the expected sequence.</p></div>
          <div className="space-y-4">
            {[{n:"01",title:"Send events into RelayOS",desc:"Use an endpoint to receive events from your website, CRM, automation platform or application."},{n:"02",title:"Define what should happen next",desc:"Configure the expected event and the time window in which it should arrive."},{n:"03",title:"Review exceptions",desc:"Use event history and incident views to understand which expected steps need attention."}].map(step => <div key={step.n} className="flex gap-5 rounded-2xl border border-relay-line bg-relay-panel p-5"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#203248] text-sm font-semibold text-relay-mint">{step.n}</div><div><h3 className="font-semibold">{step.title}</h3><p className="mt-2 text-sm leading-6 text-relay-muted">{step.desc}</p></div></div>)}
          </div>
        </div>
      </section>

      <section id="integrations" className="mx-auto max-w-7xl px-6 py-20 md:px-10 md:py-24">
        <div className="grid gap-10 md:grid-cols-2 md:items-center">
          <div><div className="text-xs font-semibold uppercase tracking-[.2em] text-relay-mint">FITS YOUR EXISTING STACK</div><h2 className="mt-4 text-3xl font-semibold leading-tight tracking-tight md:text-4xl">Keep the tools your business already depends on.</h2><p className="mt-5 text-sm leading-7 text-relay-muted">RelayOS is designed to complement your CRM and automation tools, not replace them. Send structured events to a RelayOS endpoint using an HTTP request or webhook from a system that supports it.</p><p className="mt-4 text-xs leading-6 text-relay-muted">Native app integrations are not implied here. Availability depends on each platform's ability to send events to your endpoint.</p></div>
          <div className="grid grid-cols-2 gap-3">
            {["CRM platforms","Websites and forms","Automation tools","Payment systems","Internal applications","Custom APIs"].map((item) => <div key={item} className="flex items-center gap-3 rounded-xl border border-relay-line bg-relay-panel p-4 text-sm"><Zap size={16} className="shrink-0 text-relay-mint"/>{item}</div>)}
          </div>
        </div>
      </section>

      <section className="border-y border-relay-line bg-relay-panel/50">
        <div className="mx-auto max-w-4xl px-6 py-20 text-center md:px-10 md:py-24">
          <div className="text-xs font-semibold uppercase tracking-[.2em] text-relay-mint">GET STARTED</div>
          <h2 className="mt-4 text-3xl font-semibold leading-tight tracking-tight md:text-5xl">Make your business workflows easier to trust.</h2>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-relay-muted">Create a RelayOS account and start exploring workflow visibility. Free trial access and paid plan terms will be presented clearly as the launch programme is finalised.</p>
          <Link href="/login" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-relay-mint px-6 py-3.5 text-sm font-semibold text-relay-ink transition hover:brightness-105">Get started with RelayOS <ArrowRight size={17}/></Link>
          <p className="mt-4 text-xs text-relay-muted">No payment details are requested on this sign-in screen.</p>
        </div>
      </section>

      <footer className="border-t border-relay-line">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 py-8 text-xs text-relay-muted sm:flex-row sm:items-center sm:justify-between md:px-10"><span>RelayOS by IHEETII TECHNOLOGIES LIMITED</span><div className="flex gap-5"><Link href="/login" className="font-medium text-relay-mint hover:text-white">Sign in</Link><a href="#how-it-works" className="hover:text-white">How it works</a></div></div>
      </footer>
    </main>
  );
}
